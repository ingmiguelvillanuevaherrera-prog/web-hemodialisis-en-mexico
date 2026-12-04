// Validación de Cloudflare Access para el panel /admin y /api/admin/*.
//
// Cloudflare Access pide el correo y manda un código antes de dejar pasar la petición. Cuando la deja pasar, agrega la
// cabecera Cf-Access-Jwt-Assertion con un token firmado. Aquí se revisa ese token como segunda capa: firma (con las
// llaves públicas del equipo de Access), emisor, audiencia (la aplicación de Access del panel) y vigencia.
//
// Variables (Cloudflare en producción, .env en local):
//   CF_ACCESS_TEAM_DOMAIN  dirección del equipo de Access, por ejemplo https://hemodialisis.cloudflareaccess.com
//   CF_ACCESS_AUD          "Application Audience (AUD) Tag" de la aplicación de Access que protege /admin
//
// Si no están configuradas: en `npm run dev` se deja pasar en "modo local"; en producción se niega todo.
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { variable } from './config';

export type ResultadoAcceso = { ok: true; correo: string; modoLocal: boolean } | { ok: false; motivo: string };

// Llaves públicas de Access en memoria, para no descargarlas en cada petición
const llavesPorEquipo = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

export async function validarAcceso(request: Request): Promise<ResultadoAcceso> {
  const equipo = variable('CF_ACCESS_TEAM_DOMAIN')?.replace(/\/+$/, '');
  const audiencia = variable('CF_ACCESS_AUD');

  if (!equipo || !audiencia) {
    // import.meta.env.DEV sólo es true en `npm run dev`: en la versión publicada esta salida ni siquiera existe
    if (import.meta.env.DEV) return { ok: true, correo: 'modo local (sin Cloudflare Access)', modoLocal: true };
    return { ok: false, motivo: 'Cloudflare Access no está configurado.' };
  }

  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return { ok: false, motivo: 'Falta la credencial de Cloudflare Access.' };

  if (!llavesPorEquipo.has(equipo)) {
    llavesPorEquipo.set(equipo, createRemoteJWKSet(new URL(`${equipo}/cdn-cgi/access/certs`)));
  }
  try {
    // Revisa firma, emisor, audiencia y vigencia; si cualquiera falla, lanza un error y se niega el acceso
    const { payload } = await jwtVerify(token, llavesPorEquipo.get(equipo)!, {
      issuer: equipo,
      audience: audiencia,
      algorithms: ['RS256'],
    });
    const correo = typeof payload.email === 'string' ? payload.email : 'desconocido';
    return { ok: true, correo, modoLocal: false };
  } catch {
    return { ok: false, motivo: 'La credencial de Cloudflare Access no es válida o ya venció.' };
  }
}
