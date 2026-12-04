// /api/consentimientos/:id — el visitante consulta, cambia o borra su propio registro.
// El id sólo lo conoce su navegador (lo guarda en localStorage), así que funciona como su llave.
//   GET    → 200 con el registro · 404 si no existe
//   PUT    → cuerpo { "decision": "aceptado" | "rechazado", "version": "<versión vigente>" } → 200 · 400 · 404
//   DELETE → 204 borrado · 404 si no existe
import type { APIRoute } from 'astro';
import {
  conManejoDeErrores,
  error,
  json,
  leerJson,
  metodoNoPermitido,
  origenPermitido,
  sinContenido,
} from '../../../lib/api';
import { actualizar, borrar, idValido, obtener, validarDatos } from '../../../lib/consentimientos';

// Corre en el servidor en cada petición (no se genera al compilar como las páginas)
export const prerender = false;

const ID_INVALIDO = 'El id debe ser un UUID versión 4.';
const NO_EXISTE = 'No hay un registro con ese id.';

export const GET: APIRoute = ({ params }) =>
  conManejoDeErrores(async () => {
    if (!idValido(params.id)) return error(400, ID_INVALIDO);
    const registro = await obtener(params.id);
    return registro ? json(registro) : error(404, NO_EXISTE);
  });

// Los métodos que cambian datos (PUT y DELETE) sólo se aceptan desde este mismo sitio
export const PUT: APIRoute = ({ params, request }) =>
  conManejoDeErrores(async () => {
    if (!origenPermitido(request)) return error(403, 'Origen no permitido.');
    if (!idValido(params.id)) return error(400, ID_INVALIDO);
    const cuerpo = await leerJson(request);
    if ('respuesta' in cuerpo) return cuerpo.respuesta;

    const datos = validarDatos(cuerpo.datos, { conId: false });
    if (!datos.ok) return error(400, datos.error);

    const registro = await actualizar(params.id, datos.decision);
    return registro ? json(registro) : error(404, NO_EXISTE);
  });

export const DELETE: APIRoute = ({ params, request }) =>
  conManejoDeErrores(async () => {
    if (!origenPermitido(request)) return error(403, 'Origen no permitido.');
    if (!idValido(params.id)) return error(400, ID_INVALIDO);
    return (await borrar(params.id)) ? sinContenido() : error(404, NO_EXISTE);
  });

export const ALL: APIRoute = () => metodoNoPermitido(['GET', 'PUT', 'DELETE']);
