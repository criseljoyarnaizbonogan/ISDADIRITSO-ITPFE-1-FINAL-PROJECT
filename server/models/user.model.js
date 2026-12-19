// server/models/user.model.js
// SQL for the users table. Values are always passed as ? placeholders, never
// glued into the SQL string, so user input cannot change the query (SQL injection).
import { pool } from '../db/pool.js';

// Database row (snake_case) -> object for the API (camelCase), WITHOUT the password hash.
export const toPublicUser = (row) => ({
  id: row.id,
  fullName: row.full_name,
  email: row.email,
  phone: row.phone,
  role: row.role,
  businessName: row.business_name,
});

// Returns the full row including password_hash (only the login code needs it), or null.
export const findByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0] ?? null;
};

export const findById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0] ? toPublicUser(rows[0]) : null;
};

export const createUser = async ({ fullName, email, passwordHash, phone, role, businessName }) => {
  const [result] = await pool.query(
    'INSERT INTO users (full_name, email, password_hash, phone, role, business_name) VALUES (?, ?, ?, ?, ?, ?)',
    [fullName, email, passwordHash, phone, role, businessName],
  );
  return findById(result.insertId);
};
