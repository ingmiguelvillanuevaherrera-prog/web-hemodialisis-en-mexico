// Utilidades comunes para los endpoints de /api.

/** Tamaño máximo del cuerpo de una petición, en bytes. Un registro de consentimiento ocupa menos de 150. */
const TAMANO_MAXIMO = 1024;

const CABECERAS = {
  'Content-Type': 'application/json; charset=utf-8',
  // Las respuestas tienen datos de un visitante: que nadie las guarde en caché
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export function json(datos: unknown, status = 200): Response {
  return new Response(JSON.stringify(datos), { status, headers: CABECERAS });
}

export function sinContenido(): Response {
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}

export function error(status: number, mensaje: string): Response {
  return json({ error: mensaje }, status);
}

/** 405 para los métodos que la ruta no maneja, con la lista de los que sí. */
export function metodoNoPermitido(permitidos: string[]): Response {
  const respuesta = error(405, `Método no permitido. Use ${permitidos.join(', ')}.`);
  respuesta.headers.set('Allow', permitidos.join(', '));
  return respuesta;
}

/**
 * Rechaza peticiones que cambian datos si vienen de otra página web (el navegador manda la cabecera Origin).
 * Las peticiones sin Origin (curl, scripts del servidor) se permiten.
 */
export function origenPermitido(request: Request): boolean {
  const origen = request.headers.get('Origin');
  return origen === null || origen === new URL(request.url).origin;
}

/** Lee el cuerpo JSON con límite de tamaño. Devuelve una Response de error si algo no cuadra. */
export async function leerJson(request: Request): Promise<{ datos: unknown } | { respuesta: Response }> {
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) {
    return { respuesta: error(415, 'El cuerpo debe ser JSON (Content-Type: application/json).') };
  }
  const texto = await request.text();
  // Se mide en bytes, no en letras: una letra con acento ocupa 2
  if (new TextEncoder().encode(texto).length > TAMANO_MAXIMO) {
    return { respuesta: error(413, 'El cuerpo es demasiado grande.') };
  }
  try {
    return { datos: JSON.parse(texto) };
  } catch {
    return { respuesta: error(400, 'El cuerpo no es un JSON válido.') };
  }
}

/** Ejecuta el manejador y convierte cualquier falla inesperada (por ejemplo, la base caída) en un 503 sin detalles. */
export async function conManejoDeErrores(manejador: () => Promise<Response>): Promise<Response> {
  try {
    return await manejador();
  } catch (falla) {
    console.error('Error en la API:', falla);
    return error(503, 'Servicio no disponible por el momento. Intente más tarde.');
  }
}
