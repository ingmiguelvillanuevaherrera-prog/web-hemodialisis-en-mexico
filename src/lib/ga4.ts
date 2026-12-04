// Cliente de la API de datos de Google Analytics 4 (Data API v1beta).
//
// La librería oficial de Google no funciona en Cloudflare Workers, así que la conexión es directa por REST:
//   1. Se firma un JWT con la llave privada de la cuenta de servicio (RS256, WebCrypto por medio de `jose`).
//   2. Se cambia ese JWT por un token de acceso de sólo lectura en el servidor de OAuth de Google.
//   3. Con el token se piden los reportes (runReport).
//
// Variables (Cloudflare en producción, .env en local):
//   GA4_PROPERTY_ID   número de la propiedad de Analytics (no el "G-…")
//   GA4_CLIENT_EMAIL  correo de la cuenta de servicio
//   GA4_PRIVATE_KEY   llave privada de la cuenta de servicio (secreto). Acepta los saltos de línea escritos como \n.
//   GA4_TOKEN_URL y GA4_API_URL   sólo para pruebas locales contra un simulador; en producción no se definen.
import { importPKCS8, SignJWT } from 'jose';
import { variable } from './config';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API_URL = 'https://analyticsdata.googleapis.com/v1beta';
const ALCANCE = 'https://www.googleapis.com/auth/analytics.readonly';

export interface DiaAnalytics {
  /** AAAA-MM-DD */
  fecha: string;
  usuarios: number;
  sesiones: number;
  paginasVistas: number;
  clicsWhatsapp: number;
  clicsLlamada: number;
}

export class ErrorGa4 extends Error {}

function configuracion() {
  const propiedad = variable('GA4_PROPERTY_ID');
  const correo = variable('GA4_CLIENT_EMAIL');
  // En Cloudflare la llave suele guardarse en un solo renglón, con los saltos escritos como \n
  const llave = variable('GA4_PRIVATE_KEY')?.replace(/\\n/g, '\n');
  if (!propiedad || !correo || !llave) {
    throw new ErrorGa4('Falta configurar GA4_PROPERTY_ID, GA4_CLIENT_EMAIL o GA4_PRIVATE_KEY.');
  }
  if (!/^\d+$/.test(propiedad)) throw new ErrorGa4('GA4_PROPERTY_ID debe ser sólo números (no el "G-…").');
  return {
    propiedad,
    correo,
    llave,
    tokenUrl: variable('GA4_TOKEN_URL') ?? TOKEN_URL,
    apiUrl: variable('GA4_API_URL') ?? API_URL,
  };
}

async function obtenerToken(config: ReturnType<typeof configuracion>): Promise<string> {
  let llavePrivada: CryptoKey;
  try {
    llavePrivada = await importPKCS8(config.llave, 'RS256');
  } catch {
    throw new ErrorGa4('GA4_PRIVATE_KEY no es una llave privada válida (formato PKCS#8, "BEGIN PRIVATE KEY").');
  }
  const ahora = Math.floor(Date.now() / 1000);
  const afirmacion = await new SignJWT({ scope: ALCANCE })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuer(config.correo)
    // La audiencia siempre es la dirección real de Google, aunque en pruebas el token se pida al simulador
    .setAudience(TOKEN_URL)
    .setIssuedAt(ahora)
    .setExpirationTime(ahora + 3600)
    .sign(llavePrivada);

  const respuesta = await fetch(config.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: afirmacion }),
  });
  const datos = (await respuesta.json().catch(() => ({}))) as { access_token?: string; error_description?: string };
  if (!respuesta.ok || !datos.access_token) {
    throw new ErrorGa4(`Google no dio acceso (${respuesta.status}): ${datos.error_description ?? 'sin detalle'}.`);
  }
  return datos.access_token;
}

interface Reporte {
  rows?: { dimensionValues: { value: string }[]; metricValues: { value: string }[] }[];
}

async function pedirReporte(config: ReturnType<typeof configuracion>, token: string, cuerpo: object): Promise<Reporte> {
  const respuesta = await fetch(`${config.apiUrl}/properties/${config.propiedad}:runReport`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  });
  const datos = (await respuesta.json().catch(() => ({}))) as Reporte & { error?: { message?: string } };
  if (!respuesta.ok) {
    throw new ErrorGa4(`Analytics respondió ${respuesta.status}: ${datos.error?.message ?? 'sin detalle'}.`);
  }
  return datos;
}

/** "20261203" → "2026-12-03" */
const aFecha = (valor: string) => `${valor.slice(0, 4)}-${valor.slice(4, 6)}-${valor.slice(6, 8)}`;

/** Trae de Analytics las cifras por día de los últimos `dias` días (incluido hoy). */
export async function traerUltimosDias(dias: number): Promise<DiaAnalytics[]> {
  const config = configuracion();
  const token = await obtenerToken(config);
  const rango = [{ startDate: `${dias - 1}daysAgo`, endDate: 'today' }];

  // Dos reportes al mismo tiempo: visitas por día, y clics a WhatsApp y a llamar por día
  const [trafico, eventos] = await Promise.all([
    pedirReporte(config, token, {
      dateRanges: rango,
      dimensions: [{ name: 'date' }],
      metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }],
      // Incluye los días sin visitas, para que salgan en cero
      keepEmptyRows: true,
    }),
    pedirReporte(config, token, {
      dateRanges: rango,
      dimensions: [{ name: 'date' }, { name: 'eventName' }],
      metrics: [{ name: 'eventCount' }],
      dimensionFilter: {
        filter: { fieldName: 'eventName', inListFilter: { values: ['clic_whatsapp', 'clic_llamada'] } },
      },
    }),
  ]);

  // Junta los dos reportes en una sola fila por día
  const porFecha = new Map<string, DiaAnalytics>();
  const dia = (fecha: string) => {
    if (!porFecha.has(fecha)) {
      porFecha.set(fecha, { fecha, usuarios: 0, sesiones: 0, paginasVistas: 0, clicsWhatsapp: 0, clicsLlamada: 0 });
    }
    return porFecha.get(fecha)!;
  };
  const numero = (valor: string | undefined) => Number.parseInt(valor ?? '0', 10) || 0;

  for (const fila of trafico.rows ?? []) {
    const d = dia(aFecha(fila.dimensionValues[0].value));
    d.usuarios = numero(fila.metricValues[0]?.value);
    d.sesiones = numero(fila.metricValues[1]?.value);
    d.paginasVistas = numero(fila.metricValues[2]?.value);
  }
  for (const fila of eventos.rows ?? []) {
    const d = dia(aFecha(fila.dimensionValues[0].value));
    const cuenta = numero(fila.metricValues[0]?.value);
    if (fila.dimensionValues[1].value === 'clic_whatsapp') d.clicsWhatsapp = cuenta;
    if (fila.dimensionValues[1].value === 'clic_llamada') d.clicsLlamada = cuenta;
  }
  return [...porFecha.values()].sort((a, b) => a.fecha.localeCompare(b.fecha));
}
