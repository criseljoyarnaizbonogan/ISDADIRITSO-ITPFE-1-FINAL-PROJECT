// server/controllers/categories.controller.js
import * as store from '../data/store.js';

// GET /api/categories
export const getCategories = async (req, res) => {
  res.json(await store.listCategories());
};
