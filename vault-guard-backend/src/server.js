import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';
import pool from './config/db.js';

const PORT = process.env.PORT || 4000;

// verify db pool on startup
async function start() {
  try {
    await pool.query('SELECT 1');
    console.log('Connected to Postgres');
  } catch (err) {
    console.error('Database connection failed on startup:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`VAULT-GUARD-BACKEND running on port ${PORT}`);
  });
}

start();
