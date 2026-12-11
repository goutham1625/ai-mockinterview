import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.DB_POOL_SIZE || 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined
});

export async function query(text, values) {
  return pool.query(text, values);
}

export default async function connectDB() {
  await pool.query('SELECT 1');
  const schemaPath = fileURLToPath(new URL('../migrations/001_initial.sql', import.meta.url));
  await pool.query(await readFile(schemaPath, 'utf8'));
  console.log('PostgreSQL connected and schema is ready');
}
