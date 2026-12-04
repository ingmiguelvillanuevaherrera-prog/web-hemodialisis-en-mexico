// Conexión a MySQL desde el servidor (Cloudflare Workers).
//
// Siempre se conecta por medio del binding HYPERDRIVE (wrangler.jsonc):
//   - En producción, Hyperdrive apunta a TiDB Cloud y la conexión va cifrada con TLS. La contraseña vive en la
//     configuración de Hyperdrive en Cloudflare, nunca en el código.
//   - En local (`npm run dev`), apunta al MySQL de la computadora con la variable
//     CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE del archivo .env.
import { env } from 'cloudflare:workers';
import { createConnection, type Connection } from 'mysql2/promise';

/**
 * Abre una conexión, ejecuta `trabajo` y la cierra siempre, aunque haya error.
 * Hyperdrive mantiene el pool de conexiones por debajo, así que abrir una por petición es rápido.
 */
export async function conBaseDeDatos<T>(trabajo: (conexion: Connection) => Promise<T>): Promise<T> {
  const conexion = await createConnection({
    host: env.HYPERDRIVE.host,
    user: env.HYPERDRIVE.user,
    password: env.HYPERDRIVE.password,
    database: env.HYPERDRIVE.database,
    port: env.HYPERDRIVE.port,
    // Necesario para que mysql2 funcione en Workers
    disableEval: true,
    // Fechas siempre en UTC
    timezone: 'Z',
  });
  try {
    // La sesión también en UTC, para que CURRENT_TIMESTAMP guarde la hora UTC sin importar la zona del servidor
    await conexion.query("SET time_zone = '+00:00'");
    return await trabajo(conexion);
  } finally {
    await conexion.end();
  }
}
