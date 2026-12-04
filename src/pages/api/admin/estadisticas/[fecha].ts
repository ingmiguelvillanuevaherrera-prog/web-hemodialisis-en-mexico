// DELETE /api/admin/estadisticas/AAAA-MM-DD — borra las cifras guardadas de un día (204 · 400 · 404).
// Protegido con Cloudflare Access (src/middleware.ts).
import type { APIRoute } from 'astro';
import { conManejoDeErrores, error, metodoNoPermitido, origenPermitido, sinContenido } from '../../../../lib/api';
import { borrarDia, fechaValida } from '../../../../lib/estadisticas';

export const prerender = false;

export const DELETE: APIRoute = ({ params, request }) =>
  conManejoDeErrores(async () => {
    if (!origenPermitido(request)) return error(403, 'Origen no permitido.');
    if (!fechaValida(params.fecha)) return error(400, 'La fecha debe tener el formato AAAA-MM-DD.');
    return (await borrarDia(params.fecha)) ? sinContenido() : error(404, 'No hay cifras guardadas de ese día.');
  });

export const ALL: APIRoute = () => metodoNoPermitido(['DELETE']);
