// Lógica del registro de consentimientos: validación de datos y consultas a la base.
// La usan los endpoints de src/pages/api/consentimientos/.
import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { clinica } from '../data/clinica';
import { conBaseDeDatos } from './db';

export type Decision = 'aceptado' | 'rechazado';

export interface Consentimiento {
  id: string;
  decision: Decision;
  version: string;
  creadoEn: string;
  actualizadoEn: string;
}

// UUID versión 4, como lo genera crypto.randomUUID() en el navegador
const FORMATO_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function idValido(id: unknown): id is string {
  return typeof id === 'string' && FORMATO_ID.test(id);
}

/**
 * Revisa el cuerpo de un POST o PUT. Sólo se acepta la versión vigente de la política de cookies, para que cada
 * registro diga qué texto vio la persona.
 */
export function validarDatos(
  datos: unknown,
  { conId }: { conId: boolean },
): { ok: true; id?: string; decision: Decision } | { ok: false; error: string } {
  if (typeof datos !== 'object' || datos === null || Array.isArray(datos)) {
    return { ok: false, error: 'El cuerpo debe ser un objeto JSON.' };
  }
  // Cualquier campo que no sea id, decision o version se rechaza
  const { id, decision, version, ...sobrantes } = datos as Record<string, unknown>;
  if (Object.keys(sobrantes).length > 0) {
    return { ok: false, error: `Campos no permitidos: ${Object.keys(sobrantes).join(', ')}.` };
  }
  if (conId && !idValido(id)) return { ok: false, error: 'El id debe ser un UUID versión 4.' };
  if (!conId && id !== undefined) return { ok: false, error: 'El id va en la ruta, no en el cuerpo.' };
  if (decision !== 'aceptado' && decision !== 'rechazado') {
    return { ok: false, error: 'La decisión debe ser "aceptado" o "rechazado".' };
  }
  if (version !== clinica.politicaCookies.version) {
    return { ok: false, error: `La versión de la política debe ser "${clinica.politicaCookies.version}".` };
  }
  return { ok: true, id: conId ? (id as string) : undefined, decision };
}

interface FilaConsentimiento extends RowDataPacket {
  id: string;
  decision: Decision;
  version_politica: string;
  creado_en: Date;
  actualizado_en: Date;
}

/** Convierte una fila de la base (nombres con guion bajo) al formato que devuelve la API. */
function aConsentimiento(fila: FilaConsentimiento): Consentimiento {
  return {
    id: fila.id,
    decision: fila.decision,
    version: fila.version_politica,
    creadoEn: fila.creado_en.toISOString(),
    actualizadoEn: fila.actualizado_en.toISOString(),
  };
}

// Lee un registro por id. Los "?" se llenan aparte con los valores, así nunca se mezcla texto del visitante con el SQL
const SELECCION = 'SELECT id, decision, version_politica, creado_en, actualizado_en FROM consentimientos WHERE id = ?';

export function obtener(id: string): Promise<Consentimiento | null> {
  return conBaseDeDatos(async (conexion) => {
    const [filas] = await conexion.execute<FilaConsentimiento[]>(SELECCION, [id]);
    return filas[0] ? aConsentimiento(filas[0]) : null;
  });
}

/** Crea el registro. Devuelve null si ese id ya existe. */
export function crear(id: string, decision: Decision): Promise<Consentimiento | null> {
  return conBaseDeDatos(async (conexion) => {
    // De paso borra los registros que ya pasaron su plazo de conservación (máximo 100 por vez).
    // El número de meses viene de clinica.ts, no del visitante: por eso puede ir escrito dentro del SQL.
    await conexion.execute(
      `DELETE FROM consentimientos WHERE actualizado_en < UTC_TIMESTAMP() - INTERVAL ${clinica.politicaCookies.mesesDeConservacion} MONTH LIMIT 100`,
    );
    try {
      await conexion.execute('INSERT INTO consentimientos (id, decision, version_politica) VALUES (?, ?, ?)', [
        id,
        decision,
        clinica.politicaCookies.version,
      ]);
    } catch (error) {
      // Llave primaria repetida: ese id ya está registrado
      if ((error as { code?: string }).code === 'ER_DUP_ENTRY') return null;
      throw error;
    }
    const [filas] = await conexion.execute<FilaConsentimiento[]>(SELECCION, [id]);
    return aConsentimiento(filas[0]);
  });
}

/** Cambia la decisión. Devuelve null si el registro no existe. */
export function actualizar(id: string, decision: Decision): Promise<Consentimiento | null> {
  return conBaseDeDatos(async (conexion) => {
    // actualizado_en se pone a mano para que cambie aunque la decisión sea la misma (renueva el plazo)
    const [resultado] = await conexion.execute<ResultSetHeader>(
      'UPDATE consentimientos SET decision = ?, version_politica = ?, actualizado_en = CURRENT_TIMESTAMP WHERE id = ?',
      [decision, clinica.politicaCookies.version, id],
    );
    if (resultado.affectedRows === 0) return null;
    const [filas] = await conexion.execute<FilaConsentimiento[]>(SELECCION, [id]);
    return aConsentimiento(filas[0]);
  });
}

/** Borra el registro. Devuelve false si no existía. */
export function borrar(id: string): Promise<boolean> {
  return conBaseDeDatos(async (conexion) => {
    const [resultado] = await conexion.execute<ResultSetHeader>('DELETE FROM consentimientos WHERE id = ?', [id]);
    return resultado.affectedRows > 0;
  });
}
