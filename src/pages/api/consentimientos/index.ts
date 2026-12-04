// POST /api/consentimientos — guarda la decisión del visitante la primera vez que acepta o rechaza las cookies.
// Cuerpo: { "id": "<uuid v4>", "decision": "aceptado" | "rechazado", "version": "<versión vigente>" }
// Respuestas: 201 creado · 400 datos inválidos · 403 otro origen · 409 ese id ya existe (usar PUT) · 415 · 413 · 503
import type { APIRoute } from 'astro';
import { conManejoDeErrores, error, json, leerJson, metodoNoPermitido, origenPermitido } from '../../../lib/api';
import { crear, validarDatos } from '../../../lib/consentimientos';

// Corre en el servidor en cada petición (no se genera al compilar como las páginas)
export const prerender = false;

export const POST: APIRoute = ({ request }) =>
  conManejoDeErrores(async () => {
    if (!origenPermitido(request)) return error(403, 'Origen no permitido.');
    // Si el cuerpo no sirve, leerJson ya trae lista la respuesta de error
    const cuerpo = await leerJson(request);
    if ('respuesta' in cuerpo) return cuerpo.respuesta;

    const datos = validarDatos(cuerpo.datos, { conId: true });
    if (!datos.ok) return error(400, datos.error);

    const registro = await crear(datos.id!, datos.decision);
    if (!registro) return error(409, 'Ya existe un registro con ese id. Use PUT para cambiarlo.');
    return json(registro, 201);
  });

// Cualquier otro método (por ejemplo, GET a la colección: no se puede listar a todos los visitantes)
export const ALL: APIRoute = () => metodoNoPermitido(['POST']);
