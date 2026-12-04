// Lectura de variables de entorno del servidor (Cloudflare Workers).
// En producción se configuran en Cloudflare (las llaves como secretos cifrados). En local van en el archivo .env.
import { env } from 'cloudflare:workers';

/** Devuelve la variable, o undefined si no está definida o está vacía. */
export function variable(nombre: string): string | undefined {
  const valor = (env as unknown as Record<string, unknown>)[nombre];
  return typeof valor === 'string' && valor.trim() !== '' ? valor.trim() : undefined;
}
