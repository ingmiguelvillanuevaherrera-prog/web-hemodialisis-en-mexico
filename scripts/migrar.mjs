// Corre las migraciones de db/migraciones/ que falten, en orden. Uso: `npm run db:migrar`.
//
// A qué base se conecta:
//   - DATABASE_URL, si está definida (por ejemplo, para correrlo contra TiDB Cloud una sola vez desde la terminal).
//   - Si no, CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE del archivo .env (el MySQL local).
// Si la base no está en esta misma computadora, la conexión va cifrada con TLS y se verifica el certificado.
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import mysql from 'mysql2/promise';

if (existsSync('.env')) process.loadEnvFile('.env');

const url = process.env.DATABASE_URL || process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE;
if (!url) {
  console.error('Falta la cadena de conexión. Copia .env.example como .env y llena CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE.');
  process.exit(1);
}

const destino = new URL(url);
const esLocal = ['localhost', '127.0.0.1', '::1', '[::1]'].includes(destino.hostname);

const conexion = await mysql.createConnection({
  host: destino.hostname,
  port: Number(destino.port || 3306),
  user: decodeURIComponent(destino.username),
  password: decodeURIComponent(destino.password),
  database: destino.pathname.slice(1),
  // Permite correr de una vez un archivo .sql con varias sentencias
  multipleStatements: true,
  ssl: esLocal ? undefined : { minVersion: 'TLSv1.2', rejectUnauthorized: true },
});

try {
  // Tabla que recuerda qué migraciones ya se corrieron, para no repetirlas
  await conexion.query(`CREATE TABLE IF NOT EXISTS migraciones_aplicadas (
    nombre     VARCHAR(100) NOT NULL PRIMARY KEY,
    aplicada_en DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  const [filas] = await conexion.query('SELECT nombre FROM migraciones_aplicadas');
  const aplicadas = new Set(filas.map((fila) => fila.nombre));

  // Por orden de nombre (001_, 002_, …): así se aplican en el orden en que se escribieron
  const archivos = (await readdir('db/migraciones')).filter((nombre) => nombre.endsWith('.sql')).sort();
  const pendientes = archivos.filter((nombre) => !aplicadas.has(nombre));

  for (const nombre of pendientes) {
    const sql = await readFile(`db/migraciones/${nombre}`, 'utf8');
    await conexion.query(sql);
    await conexion.query('INSERT INTO migraciones_aplicadas (nombre) VALUES (?)', [nombre]);
    console.log(`Aplicada: ${nombre}`);
  }
  console.log(pendientes.length ? 'Listo.' : 'La base ya estaba al día.');
} finally {
  await conexion.end();
}
