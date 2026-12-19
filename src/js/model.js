// src/js/model.js
// The MODEL holds the application state and the functions that change it.
// It never touches the DOM. Data comes from the Express API with fetch;
// business rules come from logic.js.
import { API_URL, PAGE_SIZE, CART_STORAGE_KEY, IMAGES } from './config.js';
import { getJSON, sendJSON } from './helpers.js';
import {
  isPreorderOpen, quantityStep, validateQuantity, computeLineTotal, computeOrderTotals, validateListing,
} from './logic.js';

export const state = {
  categories: [],
  images: IMAGES,
  products: [], // the current catalog page
  pagination: { page: 1, totalPages: 1, total: 0 },
  filters: { search: '', categoryId: 0, page: 1 },
  product: null, // the listing on the details page
  cart: [], // [{ productId, quantity }] saved in localStorage
  cartProducts: [], // full listings for the items in the cart
};

// Adds fields the views need that depend on the current time or on business rules.
const decorate = (product) => ({
  ...product,
  isOpen: isPreorderOpen(product.preorderDeadline, new Date()),
  quantityStep: quantityStep(product.unit),
});

/* ---------------- Catalog ---------------- */

export const loadCategories = async () => {
  if (state.categories.length === 0) state.categories = await getJSON(`${API_URL}/categories`);
};

// Loads one page of listings that match state.filters.
export const loadProducts = async () => {
  const { search, categoryId, page } = state.filters;
  const params = new URLSearchParams({ page, limit: PAGE_SIZE });
  if (search.trim()) params.set('search', search.trim());
  if (categoryId) params.set('categoryId', categoryId);

  const { data, page: current, totalPages, total } = await getJSON(`${API_URL}/products?${params}`);
  state.products = data.map(decorate);
  state.pagination = { page: current, totalPages, total };
};

// Changing the search or category starts again at page 1.
export const setFilters = (filters) => {
  state.filters = { ...state.filters, page: 1, ...filters };
};

export const loadProduct = async (id) => {
  state.product = decorate(await getJSON(`${API_URL}/products/${id}`));
  return state.product;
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

// Fetches the listing for every cart item. Listings that were deleted (404) are
// dropped from the cart; any other failure is reported.
export const loadCartProducts = async () => {
  const results = await Promise.allSettled(
    state.cart.map(({ productId }) => getJSON(`${API_URL}/products/${productId}`)),
  );
  const failure = results.find((r) => r.status === 'rejected' && r.reason.status !== 404);
  if (failure) throw failure.reason;

  state.cartProducts = results.filter((r) => r.status === 'fulfilled').map((r) => decorate(r.value));
  state.cart = state.cart.filter(({ productId }) => state.cartProducts.some((p) => p.id === productId));
  persistCart();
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

// Cart entries joined with their listing.
export const getCartLines = () => state.cart
  .map(({ productId, quantity }) => ({ product: state.cartProducts.find((p) => p.id === productId), quantity }))
  .filter(({ product }) => product)
  .map(({ product, quantity }) => ({
    ...product,
    productId: product.id,
    quantity,
    lineTotal: computeLineTotal(product.price, quantity),
  }));

export const updateCartQuantity = (productId, quantity) => {
  const product = state.cartProducts.find((p) => p.id === productId);
  if (!product) throw new Error('That listing is no longer available.');
  addToCart(product, quantity);
  return getCartLines().find((line) => line.productId === productId);
};

export const removeFromCart = (productId) => {
  state.cart = state.cart.filter((item) => item.productId !== productId);
  persistCart();
};

export const getCartTotals = (fulfillment) => computeOrderTotals(getCartLines(), fulfillment);

/* ---------------- Listings (create / edit / delete) ---------------- */

// Checks the rules in the browser first (fast feedback), then lets the server
// check them again and save. Returns the saved listing from the server.
export const saveListing = async (values) => {
  const listing = validateListing(values, new Date()); // throws ValidationError
  const id = Number(values.id);
  return id
    ? sendJSON(`${API_URL}/products/${id}`, 'PUT', listing)
    : sendJSON(`${API_URL}/products`, 'POST', listing);
};

export const deleteListing = async (id) => {
  await sendJSON(`${API_URL}/products/${id}`, 'DELETE');
  removeFromCart(id);
};
