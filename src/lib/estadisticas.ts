// Estadísticas del panel /admin: lo que se guarda de Google Analytics por día y el conteo de consentimientos.
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { conBaseDeDatos } from './db';
import type { DiaAnalytics } from './ga4';

export interface Totales {
  usuarios: number;
  sesiones: number;
  paginasVistas: number;
  clicsWhatsapp: number;
  clicsLlamada: number;
}

export interface ConteoConsentimientos {
  aceptados: number;
  rechazados: number;
  /** Porcentaje de personas que aceptan, de 0 a 100, o null si nadie ha decidido en el periodo */
  porcentajeAceptan: number | null;
}

// ---------- Fechas ----------

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
/** Rango máximo que se puede consultar de una vez. */
export const DIAS_MAXIMOS = 366;

/** true si es una fecha real en formato AAAA-MM-DD (rechaza, por ejemplo, 2026-02-30). */
export function fechaValida(valor: unknown): valor is string {
  if (typeof valor !== 'string' || !FORMATO_FECHA.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}

/** Hoy en la Ciudad de México, AAAA-MM-DD. */
export function hoyEnCdmx(): string {
  // El formato de Canadá ('en-CA') da justo AAAA-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());
}

export function restarDias(fecha: string, dias: number): string {
  const d = new Date(`${fecha}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - dias);
  return d.toISOString().slice(0, 10);
}

const diasEntre = (desde: string, hasta: string) =>
  Math.round((Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / 86_400_000) + 1;

/**
 * Lee ?desde=&hasta= de la URL. Sin parámetros: los últimos 30 días.
 * Devuelve el rango o un mensaje de error.
 */
export function leerRango(url: URL): { desde: string; hasta: string } | { error: string } {
  const hasta = url.searchParams.get('hasta') ?? hoyEnCdmx();
  const desde = url.searchParams.get('desde') ?? restarDias(hasta, 29);
  if (!fechaValida(desde) || !fechaValida(hasta)) return { error: 'Las fechas deben tener el formato AAAA-MM-DD.' };
  if (desde > hasta) return { error: '"desde" no puede ser después de "hasta".' };
  if (diasEntre(desde, hasta) > DIAS_MAXIMOS) return { error: `El rango máximo es de ${DIAS_MAXIMOS} días.` };
  return { desde, hasta };
}

// ---------- Estadísticas diarias ----------

interface FilaDia extends RowDataPacket {
  fecha: string;
  usuarios: number;
  sesiones: number;
  paginas_vistas: number;
  clics_whatsapp: number;
  clics_llamada: number;
}

/** Guarda (o reemplaza) las cifras de cada día. Devuelve cuántos días se guardaron. */
export function guardarDias(dias: DiaAnalytics[]): Promise<number> {
  if (dias.length === 0) return Promise.resolve(0);
  return conBaseDeDatos(async (conexion) => {
    // Un solo INSERT para todos los días. Si un día ya estaba guardado (misma fecha), se reemplazan sus cifras.
    const marcas = dias.map(() => '(?, ?, ?, ?, ?, ?)').join(', ');
    const valores = dias.flatMap((d) => [d.fecha, d.usuarios, d.sesiones, d.paginasVistas, d.clicsWhatsapp, d.clicsLlamada]);
    await conexion.execute(
      `INSERT INTO estadisticas_diarias (fecha, usuarios, sesiones, paginas_vistas, clics_whatsapp, clics_llamada)
       VALUES ${marcas}
       ON DUPLICATE KEY UPDATE usuarios = VALUES(usuarios), sesiones = VALUES(sesiones),
         paginas_vistas = VALUES(paginas_vistas), clics_whatsapp = VALUES(clics_whatsapp),
         clics_llamada = VALUES(clics_llamada), actualizado_en = CURRENT_TIMESTAMP`,
      valores,
    );
    return dias.length;
  });
}

export function listarDias(desde: string, hasta: string): Promise<DiaAnalytics[]> {
  return conBaseDeDatos(async (conexion) => {
    const [filas] = await conexion.execute<FilaDia[]>(
      `SELECT DATE_FORMAT(fecha, '%Y-%m-%d') AS fecha, usuarios, sesiones, paginas_vistas, clics_whatsapp, clics_llamada
       FROM estadisticas_diarias WHERE fecha BETWEEN ? AND ? ORDER BY fecha`,
      [desde, hasta],
    );
    return filas.map((f) => ({
      fecha: f.fecha,
      usuarios: f.usuarios,
      sesiones: f.sesiones,
      paginasVistas: f.paginas_vistas,
      clicsWhatsapp: f.clics_whatsapp,
      clicsLlamada: f.clics_llamada,
    }));
  });
}

export function sumar(dias: DiaAnalytics[]): Totales {
  return dias.reduce<Totales>(
    (t, d) => ({
      usuarios: t.usuarios + d.usuarios,
      sesiones: t.sesiones + d.sesiones,
      paginasVistas: t.paginasVistas + d.paginasVistas,
      clicsWhatsapp: t.clicsWhatsapp + d.clicsWhatsapp,
      clicsLlamada: t.clicsLlamada + d.clicsLlamada,
    }),
    { usuarios: 0, sesiones: 0, paginasVistas: 0, clicsWhatsapp: 0, clicsLlamada: 0 },
  );
}

/** Borra un día. Devuelve false si no existía. */
export function borrarDia(fecha: string): Promise<boolean> {
  return conBaseDeDatos(async (conexion) => {
    const [resultado] = await conexion.execute<ResultSetHeader>('DELETE FROM estadisticas_diarias WHERE fecha = ?', [
      fecha,
    ]);
    return resultado.affectedRows > 0;
  });
}

// ---------- Consentimientos ----------

/** Cuántas decisiones (según su último cambio) hubo en el rango, con fechas de la Ciudad de México. */
export function contarConsentimientos(desde: string, hasta: string): Promise<ConteoConsentimientos> {
  return conBaseDeDatos(async (conexion) => {
    // actualizado_en está en UTC; la Ciudad de México está en UTC-6 todo el año (sin horario de verano desde 2022)
    const [filas] = await conexion.execute<(RowDataPacket & { decision: string; total: number })[]>(
      `SELECT decision, COUNT(*) AS total FROM consentimientos
       WHERE DATE(actualizado_en - INTERVAL 6 HOUR) BETWEEN ? AND ?
       GROUP BY decision`,
      [desde, hasta],
    );
    const aceptados = Number(filas.find((f) => f.decision === 'aceptado')?.total ?? 0);
    const rechazados = Number(filas.find((f) => f.decision === 'rechazado')?.total ?? 0);
    // Porcentaje con un decimal (por ejemplo 66.7); null si nadie decidió en el periodo
    const total = aceptados + rechazados;
    return { aceptados, rechazados, porcentajeAceptan: total ? Math.round((aceptados / total) * 1000) / 10 : null };
  });
}
