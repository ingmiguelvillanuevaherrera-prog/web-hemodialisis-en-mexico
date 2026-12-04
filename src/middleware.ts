// Protege el panel /admin y la API /api/admin/* con Cloudflare Access (ver src/lib/acceso.ts).
// El resto del sitio no pasa por aquí.
import { defineMiddleware } from 'astro:middleware';

const esZonaAdmin = (ruta: string) => ruta === '/admin' || ruta.startsWith('/admin/') || ruta.startsWith('/api/admin/');

export const onRequest = defineMiddleware(async (contexto, siguiente) => {
  if (!esZonaAdmin(contexto.url.pathname)) return siguiente();

  // Se importa aquí para que las páginas estáticas (que se generan con Node al compilar) no carguen código de Workers
  const { validarAcceso } = await import('./lib/acceso');
  const acceso = await validarAcceso(contexto.request);

  if (!acceso.ok) {
    const cabeceras = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
    if (contexto.url.pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: acceso.motivo }), {
        status: 403,
        headers: { ...cabeceras, 'Content-Type': 'application/json; charset=utf-8' },
      });
    }
    return new Response(`Acceso restringido. ${acceso.motivo}`, {
      status: 403,
      headers: { ...cabeceras, 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  contexto.locals.admin = { correo: acceso.correo, modoLocal: acceso.modoLocal };
  const respuesta = await siguiente();
  // Nada del panel se guarda en caché ni aparece en buscadores
  respuesta.headers.set('Cache-Control', 'no-store');
  respuesta.headers.set('X-Robots-Tag', 'noindex');
  // Las respuestas del servidor no pasan por public/_headers: se ponen aquí las protecciones básicas
  respuesta.headers.set('X-Frame-Options', 'DENY');
  respuesta.headers.set('X-Content-Type-Options', 'nosniff');
  respuesta.headers.set('Referrer-Policy', 'same-origin');
  return respuesta;
});
