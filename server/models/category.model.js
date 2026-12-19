// server/models/category.model.js
// SQL for the categories table.
import { pool } from '../db/pool.js';

export const listCategories = async () => {
  const [rows] = await pool.query('SELECT id, name FROM categories ORDER BY id');
  return rows;
};

export const categoryExists = async (id) => {
  const [rows] = await pool.query('SELECT 1 FROM categories WHERE id = ?', [id]);
  return rows.length > 0;
};
