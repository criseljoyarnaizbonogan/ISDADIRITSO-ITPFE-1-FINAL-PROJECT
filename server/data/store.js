// server/data/store.js
// In-memory data store for Activity 5. The functions are async on purpose: they
// have the same shape a database would have, so Activity 6 can swap this file
// for real MySQL queries without changing the route handlers much.
// Data resets every time the server restarts.
import { categories, products as sampleProducts } from './sampleData.js';

let products = sampleProducts.map((product) => ({ ...product }));
let nextId = products.length + 1;

const withCategoryName = (product) => ({
  ...product,
  categoryName: categories.find((c) => c.id === product.categoryId)?.name ?? 'Other',
});

export const listCategories = async () => categories;

export const categoryExists = async (id) => categories.some((c) => c.id === id);

// Filters by search text and category, then returns one page of results.
export const listProducts = async ({ search = '', categoryId = 0, page = 1, limit = 8 }) => {
  const term = search.toLowerCase();
  const matches = products
    .filter((p) => !categoryId || p.categoryId === categoryId)
    .filter((p) => !term || p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term))
    .sort((a, b) => a.availableDate.localeCompare(b.availableDate) || a.id - b.id);

  const total = matches.length;
  const start = (page - 1) * limit;
  return {
    data: matches.slice(start, start + limit).map(withCategoryName),
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
};

export const findProduct = async (id) => {
  const product = products.find((p) => p.id === id);
  return product ? withCategoryName(product) : null;
};

export const createProduct = async (fields) => {
  const product = { id: nextId, ...fields };
  nextId += 1;
  products.push(product);
  return withCategoryName(product);
};

// Returns the updated listing, or null when the id does not exist.
export const updateProduct = async (id, fields) => {
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...fields, id };
  return withCategoryName(products[index]);
};

// Returns true when a listing was deleted.
export const deleteProduct = async (id) => {
  const before = products.length;
  products = products.filter((p) => p.id !== id);
  return products.length < before;
};
