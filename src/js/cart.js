// src/js/cart.js
// The pre-order cart is a list of { productId, quantity } saved in localStorage,
// so it survives page changes and reloads.

const STORAGE_KEY = 'isdadiretso.cart';

export const loadCart = () => {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(items) ? items : [];
  } catch {
    return []; // corrupted or missing data: start with an empty cart
  }
};

export const saveCart = (items) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

// Adds a quantity to the cart, replacing any earlier quantity for the same listing.
export const setCartItem = (items, productId, quantity) => [
  ...items.filter((item) => item.productId !== productId),
  { productId, quantity },
];

export const removeCartItem = (items, productId) => items.filter((item) => item.productId !== productId);
