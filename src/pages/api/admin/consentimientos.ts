// GET /api/admin/consentimientos?desde=AAAA-MM-DD&hasta=AAAA-MM-DD — cuántas personas aceptaron y cuántas rechazaron.
// Sólo da conteos, nunca los ids. Sin fechas: los últimos 30 días. Protegido con Cloudflare Access.
import type { APIRoute } from 'astro';
import { conManejoDeErrores, error, json, metodoNoPermitido } from '../../../lib/api';
import { contarConsentimientos, leerRango } from '../../../lib/estadisticas';

export const prerender = false;

export const GET: APIRoute = ({ url }) =>
  conManejoDeErrores(async () => {
    const rango = leerRango(url);
    if ('error' in rango) return error(400, rango.error);
    return json({ ...rango, ...(await contarConsentimientos(rango.desde, rango.hasta)) });
  });

export const ALL: APIRoute = () => metodoNoPermitido(['GET']);
