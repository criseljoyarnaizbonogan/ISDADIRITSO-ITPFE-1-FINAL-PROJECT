// server/controllers/categories.controller.js
import { listCategories } from '../models/category.model.js';

// GET /api/categories
export const getCategories = async (req, res) => {
  res.json(await listCategories());
};
