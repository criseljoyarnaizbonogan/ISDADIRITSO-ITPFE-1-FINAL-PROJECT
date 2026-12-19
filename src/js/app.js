// src/js/app.js
// Entry module. Every page loads this file with <script type="module">, and the
// <body data-page="..."> attribute decides which page set-up function runs.
import { products, categories, images } from './data.js';
import {
  renderProductList, renderProductDetail, renderNotFound, renderCart, renderTotals,
  fillOptions, showMessage,
} from './render.js';
import { attachValidation, showError } from './validation.js';
import { listingChecks, registerChecks } from './formRules.js';
import {
  UNITS, ValidationError, validateQuantity, validateListing, computeLineTotal,
  computeOrderTotals, isPreorderOpen,
} from './logic.js';
import { formatPeso, formatQuantity } from './format.js';
import { loadCart, saveCart, setCartItem, removeCartItem } from './cart.js';

const categoryName = (id) => categories.find((category) => category.id === id)?.name ?? 'Other';

// Adds the category name and the open/closed state so the render functions can show them.
const decorate = (product) => ({
  ...product,
  categoryName: categoryName(product.categoryId),
  isOpen: isPreorderOpen(product.preorderDeadline, new Date()),
});

const findProduct = (id) => products.find((p) => p.id === id);

const idFromUrl = () => Number(new URLSearchParams(window.location.search).get('id'));

// "2026-12-21T10:00:00.000Z" -> "2026-12-21T18:00" (local time) for <input type="datetime-local">
const toLocalInput = (iso) => {
  const date = new Date(iso);
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

const updateCartCount = () => {
  document.querySelector('#cart-count').textContent = loadCart().length;
};

const initCatalog = () => {
  const list = document.querySelector('#product-list');
  const count = document.querySelector('#result-count');
  const form = document.querySelector('#filter-form');
  const categorySelect = form.elements.category;

  fillOptions(categorySelect, categories.map(({ id, name }) => ({ value: id, label: name })));

  const update = () => {
    const search = form.elements.search.value.trim().toLowerCase();
    const categoryId = Number(categorySelect.value);
    const matches = products
      .filter((p) => !categoryId || p.categoryId === categoryId)
      .filter((p) => p.name.toLowerCase().includes(search))
      .map(decorate);

    renderProductList(list, matches);
    count.textContent = `${matches.length} of ${products.length} listings`;
  };

  form.addEventListener('input', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  update();
};

const initDetail = () => {
  const container = document.querySelector('#product-detail');
  const product = findProduct(idFromUrl());

  if (!product) {
    renderNotFound(container);
    return;
  }
  document.title = `${product.name} — IsdaDiretso`;
  renderProductDetail(container, decorate(product));

  const orderForm = document.querySelector('#order-form');
  if (!orderForm) return; // pre-orders closed

  const lineTotal = document.querySelector('#line-total');
  const message = document.querySelector('#order-message');

  // Live line total while the customer types a quantity.
  orderForm.addEventListener('input', () => {
    try {
      const quantity = validateQuantity(orderForm.elements.quantity.value, product);
      lineTotal.textContent = formatPeso(computeLineTotal(product.price, quantity));
      showError(orderForm, 'quantity', '');
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error;
      lineTotal.textContent = '—';
      showError(orderForm, 'quantity', error.message);
    }
  });

  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      const quantity = validateQuantity(orderForm.elements.quantity.value, product);
      saveCart(setCartItem(loadCart(), product.id, quantity));
      updateCartCount();
      showMessage(message, `Added ${formatQuantity(quantity, product.unit)} to your pre-order.`);
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error;
      showError(orderForm, 'quantity', error.message);
    }
  });
};

const initCart = () => {
  const itemsEl = document.querySelector('#cart-items');
  const totalsEl = document.querySelector('#cart-totals');
  const messageEl = document.querySelector('#cart-message');
  const form = document.querySelector('#checkout-form');

  // Joins cart entries with their listing data. Listings that no longer exist are dropped.
  const cartLines = () => loadCart()
    .map(({ productId, quantity }) => ({ product: findProduct(productId), quantity }))
    .filter(({ product }) => product)
    .map(({ product, quantity }) => ({
      ...product,
      productId: product.id,
      quantity,
      lineTotal: computeLineTotal(product.price, quantity),
    }));

  const refresh = () => {
    const lines = cartLines();
    renderCart(itemsEl, lines);
    messageEl.innerHTML = '';
    try {
      renderTotals(totalsEl, computeOrderTotals(lines, form.elements.fulfillment.value));
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error;
      totalsEl.innerHTML = '';
      showMessage(messageEl, error.message, 'error');
    }
    updateCartCount();
  };

  itemsEl.addEventListener('change', ({ target }) => {
    if (!target.dataset.productId) return;
    const product = findProduct(Number(target.dataset.productId));
    try {
      const quantity = validateQuantity(target.value, product);
      saveCart(setCartItem(loadCart(), product.id, quantity));
      refresh();
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error;
      showMessage(messageEl, `${product.name}: ${error.message}`, 'error');
    }
  });

  itemsEl.addEventListener('click', ({ target }) => {
    if (!target.dataset.remove) return;
    saveCart(removeCartItem(loadCart(), Number(target.dataset.remove)));
    refresh();
  });

  form.addEventListener('change', refresh);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      const { total } = computeOrderTotals(cartLines(), form.elements.fulfillment.value);
      showMessage(messageEl, `Your pre-order total is ${formatPeso(total)}. (Placing orders needs an account — Activity 6.)`, 'info');
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error;
      showMessage(messageEl, error.message, 'error');
    }
  });

  refresh();
};

const initListingForm = () => {
  const form = document.querySelector('#listing-form');
  const message = document.querySelector('#form-message');

  fillOptions(form.elements.categoryId, categories.map(({ id, name }) => ({ value: id, label: name })));
  fillOptions(form.elements.unit, UNITS.map((unit) => ({ value: unit, label: unit })));
  fillOptions(form.elements.image, images.map((path) => ({
    value: path,
    label: path.split('/').pop().replace('.webp', ''),
  })));

  // Edit mode: product-form.html?id=3 fills the form with that listing.
  const existing = findProduct(idFromUrl());
  if (existing) {
    document.querySelector('#form-title').textContent = `Edit: ${existing.name}`;
    const { allowDelivery, allowPickup, availableDate, preorderDeadline, ...fields } = existing;
    Object.entries(fields).forEach(([key, value]) => {
      if (form.elements[key]) form.elements[key].value = value;
    });
    form.elements.availableDate.value = toLocalInput(availableDate).slice(0, 10);
    form.elements.preorderDeadline.value = toLocalInput(preorderDeadline);
    form.elements.allowDelivery.checked = allowDelivery;
    form.elements.allowPickup.checked = allowPickup;
  }

  attachValidation(form, {
    checks: listingChecks,
    onValid: (values) => {
      // The pure business rule has the final say, even after the inline checks pass.
      try {
        const listing = validateListing(values, new Date());
        showMessage(message, `"${listing.name}" is valid at ${formatPeso(listing.price)} per ${listing.unit}. (Saving arrives with the server in Activity 5.)`);
      } catch (error) {
        if (!(error instanceof ValidationError)) throw error;
        showError(form, error.field, error.message);
        showMessage(message, error.message, 'error');
      }
    },
  });
};

const initLogin = () => {
  const form = document.querySelector('#login-form');
  attachValidation(form, {
    onValid: ({ email }) => showMessage(document.querySelector('#form-message'), `Form is valid for ${email}. (Login arrives in Activity 6.)`, 'info'),
  });
};

const initRegister = () => {
  const form = document.querySelector('#register-form');
  const businessField = document.querySelector('#business-field');

  // Show the business name field only for sellers.
  form.addEventListener('change', ({ target }) => {
    if (target.name === 'role') businessField.classList.toggle('hidden', target.value !== 'seller');
  });

  attachValidation(form, {
    checks: registerChecks,
    onValid: ({ fullName }) => showMessage(document.querySelector('#form-message'), `Thanks, ${fullName}! The form is valid. (Accounts are saved in Activity 6.)`, 'info'),
  });
};

const pages = {
  catalog: initCatalog,
  detail: initDetail,
  cart: initCart,
  'listing-form': initListingForm,
  login: initLogin,
  register: initRegister,
};

updateCartCount();
pages[document.body.dataset.page]?.();
