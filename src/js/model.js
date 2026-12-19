// src/js/model.js
// The MODEL holds the application state and the functions that change it.
// It never touches the DOM. Business rules come from logic.js.
import { products as sampleProducts, categories as sampleCategories, images } from './data.js';
import { CART_STORAGE_KEY, SIMULATED_DELAY_MS } from './config.js';
import { wait } from './helpers.js';
import {
  isPreorderOpen, quantityStep, validateQuantity, computeLineTotal, computeOrderTotals, validateListing,
} from './logic.js';

// In-memory copy of the sample listings, so created/edited listings show up until reload.
let listings = [...sampleProducts];

export const state = {
  categories: [],
  images,
  products: [],
  product: null,
  filters: { search: '', categoryId: 0 },
  cart: [], // [{ productId, quantity }]
};

// Adds fields the views need: the category's name and whether pre-orders are still open.
const decorate = (product) => ({
  ...product,
  categoryName: state.categories.find((c) => c.id === product.categoryId)?.name ?? 'Other',
  isOpen: isPreorderOpen(product.preorderDeadline, new Date()),
  quantityStep: quantityStep(product.unit),
});

/* ---------------- Catalog ---------------- */

// decorate() needs the categories, so every loader calls this first.
const ensureCategories = () => {
  if (state.categories.length === 0) state.categories = [...sampleCategories];
};

export const loadCatalog = async () => {
  await wait(SIMULATED_DELAY_MS);
  ensureCategories();
  state.products = listings.map(decorate);
};

export const loadProduct = async (id) => {
  await wait(SIMULATED_DELAY_MS);
  ensureCategories();
  const found = listings.find((p) => p.id === id);
  if (!found) throw new Error('That listing does not exist.');
  state.product = decorate(found);
  return state.product;
};

export const setFilters = (filters) => {
  state.filters = { ...state.filters, ...filters };
};

export const getFilteredProducts = () => {
  const search = state.filters.search.trim().toLowerCase();
  const { categoryId } = state.filters;
  return state.products
    .filter((p) => !categoryId || p.categoryId === categoryId)
    .filter((p) => p.name.toLowerCase().includes(search));
};

/* ---------------- Listings (create / edit) ---------------- */

export const saveListing = async (values) => {
  const listing = validateListing(values, new Date()); // throws ValidationError
  await wait(SIMULATED_DELAY_MS);
  const id = Number(values.id);
  const existing = listings.find((p) => p.id === id);

  if (existing) {
    const updated = { ...existing, ...listing };
    listings = listings.map((p) => (p.id === id ? updated : p));
    return updated;
  }
  const created = {
    ...listing,
    id: Math.max(0, ...listings.map((p) => p.id)) + 1,
    sellerId: 0,
    sellerName: 'You (demo seller)',
  };
  listings = [...listings, created];
  return created;
};

/* ---------------- Pre-order cart ---------------- */

const persistCart = () => localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));

export const loadCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
    state.cart = Array.isArray(saved) ? saved : [];
  } catch {
    state.cart = [];
  }
};

// Price × quantity for the detail page, without adding anything to the cart.
export const previewLineTotal = (product, quantity) =>
  computeLineTotal(product.price, validateQuantity(quantity, product));

export const addToCart = (product, quantity) => {
  const qty = validateQuantity(quantity, product); // throws ValidationError
  const inCart = state.cart.some((item) => item.productId === product.id);
  // Update the quantity in place so the line keeps its position in the cart.
  state.cart = inCart
    ? state.cart.map((item) => (item.productId === product.id ? { ...item, quantity: qty } : item))
    : [...state.cart, { productId: product.id, quantity: qty }];
  persistCart();
  return qty;
};

// Cart entries joined with their listing. Listings that no longer exist are skipped.
export const getCartLines = () => state.cart
  .map(({ productId, quantity }) => ({ product: state.products.find((p) => p.id === productId), quantity }))
  .filter(({ product }) => product)
  .map(({ product, quantity }) => ({
    ...product,
    productId: product.id,
    quantity,
    lineTotal: computeLineTotal(product.price, quantity),
  }));

export const updateCartQuantity = (productId, quantity) => {
  const product = state.products.find((p) => p.id === productId);
  if (!product) throw new Error('That listing is no longer available.');
  addToCart(product, quantity);
  return getCartLines().find((line) => line.productId === productId);
};

export const removeFromCart = (productId) => {
  state.cart = state.cart.filter((item) => item.productId !== productId);
  persistCart();
};

export const getCartTotals = (fulfillment) => computeOrderTotals(getCartLines(), fulfillment);
