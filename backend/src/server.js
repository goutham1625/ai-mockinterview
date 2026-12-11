import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

const port = process.env.PORT || 5000;

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be set to at least 32 characters');

await connectDB();

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`API running on port ${port}`);
});

const shutdown = async () => {
  server.close();
  const { pool } = await import('./config/db.js');
  await pool.end();
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
