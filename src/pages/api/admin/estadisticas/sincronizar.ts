// POST /api/admin/estadisticas/sincronizar — trae de Google Analytics los últimos 30 días y los guarda en la base.
// Protegido con Cloudflare Access (src/middleware.ts).
// Respuestas: 200 { diasGuardados } · 403 · 502 si Google falla (con el motivo) · 503 si la base falla
import type { APIRoute } from 'astro';
import { conManejoDeErrores, error, json, metodoNoPermitido, origenPermitido } from '../../../../lib/api';
import { guardarDias } from '../../../../lib/estadisticas';
import { ErrorGa4, traerUltimosDias } from '../../../../lib/ga4';

export const prerender = false;

/** Días que se traen en cada sincronización. */
const DIAS_A_SINCRONIZAR = 30;

export const POST: APIRoute = ({ request }) =>
  conManejoDeErrores(async () => {
    if (!origenPermitido(request)) return error(403, 'Origen no permitido.');
    let dias;
    try {
      dias = await traerUltimosDias(DIAS_A_SINCRONIZAR);
    } catch (falla) {
      // Fallas de Google (permisos, llave, propiedad) se muestran con su motivo; las demás terminan en 503
      if (falla instanceof ErrorGa4) return error(502, falla.message);
      throw falla;
    }
    const diasGuardados = await guardarDias(dias);
    return json({ diasGuardados, desde: dias[0]?.fecha ?? null, hasta: dias.at(-1)?.fecha ?? null });
  });

export const ALL: APIRoute = () => metodoNoPermitido(['POST']);
