// server/controllers/products.controller.js
// Route handlers for /api/products. Each one is async; in Express 5 a rejected
// promise (a thrown error) is passed to the error-handling middleware automatically.
import * as products from '../models/product.model.js';
import { categoryExists } from '../models/category.model.js';
import { validateListing } from '../../src/js/logic.js';
import HttpError from '../utils/HttpError.js';
import { parseId, positiveIntOr } from '../utils/params.js';

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 50;

// Runs the SAME business rules as the browser (logic.js), because a request can
// come from anywhere — not only from our form.
const validateBody = async (body) => {
  const listing = validateListing(body ?? {}, new Date());
  if (!(await categoryExists(listing.categoryId))) {
    throw new HttpError(400, 'That category does not exist.', 'categoryId');
  }
  return listing;
};

// Loads a listing and checks that the logged-in user may change it:
// its own seller, or an admin. Anyone else gets 403 Forbidden.
const findOwnedProduct = async (req) => {
  const product = await products.findProduct(parseId(req.params.id, 'Listing'));
  if (!product) throw new HttpError(404, 'Listing not found.');
  if (product.sellerId !== req.user.id && req.user.role !== 'admin') {
    throw new HttpError(403, 'You can only change your own listings.');
  }
  return product;
};

// GET /api/products?search=tuna&categoryId=1&page=1&limit=8
export const getProducts = async (req, res) => {
  const result = await products.listProducts({
    search: String(req.query.search ?? '').trim(),
    categoryId: positiveIntOr(req.query.categoryId, 0),
    page: positiveIntOr(req.query.page, 1),
    limit: Math.min(positiveIntOr(req.query.limit, DEFAULT_LIMIT), MAX_LIMIT),
  });
  res.json(result);
};
// GET /api/products/mine — listings owned by the logged-in seller
export const getMyProducts = async (req, res) => {
  const listings = await products.listProductsForSeller(req.user.id);
  res.json(listings);
};
// GET /api/products/:id
export const getProduct = async (req, res) => {
  const product = await products.findProduct(parseId(req.params.id, 'Listing'));
  if (!product) throw new HttpError(404, 'Listing not found.');
  res.json(product);
};

// POST /api/products   (requireAuth + requireRole('seller', 'admin'))
export const createProduct = async (req, res) => {
  const listing = await validateBody(req.body);
  const created = await products.createProduct(req.user.id, listing); // owner = the logged-in user
  res.status(201).location(`/api/products/${created.id}`).json(created);
};

// PUT /api/products/:id   (requireAuth, owner or admin)
export const updateProduct = async (req, res) => {
  const { id } = await findOwnedProduct(req);
  const listing = await validateBody(req.body);
  res.json(await products.updateProduct(id, listing));
};

// DELETE /api/products/:id   (requireAuth, owner or admin)
export const deleteProduct = async (req, res) => {
  const { id } = await findOwnedProduct(req);
  await products.deleteProduct(id);
  res.status(204).end();
};
