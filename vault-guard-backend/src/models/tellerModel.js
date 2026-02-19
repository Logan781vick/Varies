import pool from '../config/db.js';

export async function createTellerRecord(tellerTable, { userId, data }) {
  const res = await pool.query(
    `INSERT INTO ${tellerTable} (user_id, data, created_at) VALUES ($1,$2,NOW()) RETURNING *`,
    [userId, data]
  );
  return res.rows[0];
}

export async function getTellerRecords(tellerTable, { userId, isAdmin }) {
  if (isAdmin) {
    const res = await pool.query(`SELECT * FROM ${tellerTable} ORDER BY created_at DESC`);
    return res.rows;
  }
  const res = await pool.query(`SELECT * FROM ${tellerTable} WHERE user_id = $1 ORDER BY created_at DESC`, [userId]);
  return res.rows;
}

export async function getTellerRecordById(tellerTable, id) {
  const res = await pool.query(`SELECT * FROM ${tellerTable} WHERE id = $1`, [id]);
  return res.rows[0];
}

export async function updateTellerRecord(tellerTable, id, { data }) {
  const res = await pool.query(`UPDATE ${tellerTable} SET data = $1, updated_at = NOW() WHERE id = $2 RETURNING *`, [data, id]);
  return res.rows[0];
}

export async function deleteTellerRecord(tellerTable, id) {
  await pool.query(`DELETE FROM ${tellerTable} WHERE id = $1`, [id]);
}
