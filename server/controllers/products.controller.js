// server/controllers/products.controller.js
// Route handlers for /api/products. Each one is async; in Express 5 a rejected
// promise (a thrown error) is passed to the error-handling middleware automatically.
import * as store from '../data/store.js';
import { validateListing } from '../../src/js/logic.js';
import HttpError from '../utils/HttpError.js';

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 50;

// "/api/products/abc" must not reach the store: reject ids that are not positive whole numbers.
const parseId = (value) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Listing id must be a positive whole number.');
  return id;
};

const positiveIntOr = (value, fallback) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
};

// Runs the SAME business rules as the browser (logic.js), because a request can
// come from anywhere — not only from our form.
const validateBody = async (body) => {
  const listing = validateListing(body ?? {}, new Date());
  if (!(await store.categoryExists(listing.categoryId))) {
    throw new HttpError(400, 'That category does not exist.', 'categoryId');
  }
  return listing;
};

// GET /api/products?search=tuna&categoryId=1&page=1&limit=8
export const getProducts = async (req, res) => {
  const result = await store.listProducts({
    search: String(req.query.search ?? '').trim(),
    categoryId: positiveIntOr(req.query.categoryId, 0),
    page: positiveIntOr(req.query.page, 1),
    limit: Math.min(positiveIntOr(req.query.limit, DEFAULT_LIMIT), MAX_LIMIT),
  });
  res.json(result);
};

// GET /api/products/:id
export const getProduct = async (req, res) => {
  const product = await store.findProduct(parseId(req.params.id));
  if (!product) throw new HttpError(404, 'Listing not found.');
  res.json(product);
};

// POST /api/products
export const createProduct = async (req, res) => {
  const listing = await validateBody(req.body);
  const created = await store.createProduct({ ...listing, sellerId: 0, sellerName: 'Demo seller' });
  res.status(201).location(`/api/products/${created.id}`).json(created);
};

// PUT /api/products/:id  (replaces every editable field)
export const updateProduct = async (req, res) => {
  const id = parseId(req.params.id);
  const listing = await validateBody(req.body);
  const updated = await store.updateProduct(id, listing);
  if (!updated) throw new HttpError(404, 'Listing not found.');
  res.json(updated);
};

// DELETE /api/products/:id
export const deleteProduct = async (req, res) => {
  const deleted = await store.deleteProduct(parseId(req.params.id));
  if (!deleted) throw new HttpError(404, 'Listing not found.');
  res.status(204).end();
};
