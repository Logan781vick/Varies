import pool from '../config/db.js';

export async function storeRefreshToken({ userId, tokenHash, expiresAt }) {
  const res = await pool.query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at, created_at) VALUES ($1,$2,$3,NOW()) RETURNING id, user_id, expires_at`,
    [userId, tokenHash, expiresAt]
  );
  return res.rows[0];
}

export async function findRefreshToken(tokenHash) {
  const res = await pool.query('SELECT * FROM refresh_tokens WHERE token_hash = $1', [tokenHash]);
  return res.rows[0];
}

export async function deleteRefreshTokenById(id) {
  await pool.query('DELETE FROM refresh_tokens WHERE id = $1', [id]);
}

export async function deleteRefreshTokensForUser(userId) {
  await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);
}
