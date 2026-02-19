import pkg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});

pool.on('error', (err) => {
  console.error('Unexpected PG client error', err);
});

// simple reconnect helper
async function ensureConnection() {
  try {
    await pool.query('SELECT 1');
  } catch (err) {
    console.warn('DB ping failed, will attempt reconnection:', err.message);
    // pool will attempt to reconnect on next query; no blocking retry here
  }
}

setInterval(ensureConnection, 60_000);

export default pool;
