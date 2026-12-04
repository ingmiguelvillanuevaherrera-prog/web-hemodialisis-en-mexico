// GET /api/admin/estadisticas?desde=AAAA-MM-DD&hasta=AAAA-MM-DD — cifras guardadas por día y sus totales.
// Sin fechas: los últimos 30 días. Protegido con Cloudflare Access (src/middleware.ts).
import type { APIRoute } from 'astro';
import { conManejoDeErrores, error, json, metodoNoPermitido } from '../../../../lib/api';
import { leerRango, listarDias, sumar } from '../../../../lib/estadisticas';

export const prerender = false;

export const GET: APIRoute = ({ url }) =>
  conManejoDeErrores(async () => {
    const rango = leerRango(url);
    if ('error' in rango) return error(400, rango.error);
    const dias = await listarDias(rango.desde, rango.hasta);
    return json({ ...rango, dias, totales: sumar(dias) });
  });

export const ALL: APIRoute = () => metodoNoPermitido(['GET']);
