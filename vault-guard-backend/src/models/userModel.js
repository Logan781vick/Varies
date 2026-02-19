import pool from '../config/db.js';

export async function createUser({ email, passwordHash, role, name }) {
  const res = await pool.query(
    `INSERT INTO users (email, password_hash, role, name, created_at) VALUES ($1,$2,$3,$4,NOW()) RETURNING id,email,role,name,created_at`,
    [email, passwordHash, role, name]
  );
  return res.rows[0];
}

export async function findUserByEmail(email) {
  const res = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return res.rows[0];
}

export async function findUserById(id) {
  const res = await pool.query('SELECT id,email,role,name,created_at FROM users WHERE id = $1', [id]);
  return res.rows[0];
}

export async function emailExists(email) {
  const res = await pool.query('SELECT 1 FROM users WHERE email = $1', [email]);
  return res.rowCount > 0;
}
