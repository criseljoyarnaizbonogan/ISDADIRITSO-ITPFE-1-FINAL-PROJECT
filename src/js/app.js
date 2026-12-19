// src/js/app.js
// Entry module. Every page loads this file with <script type="module">, and the
// <body data-page="..."> attribute decides which page set-up function runs.
import { products, categories, units, images } from './data.js';
import {
  renderProductList, renderProductDetail, renderNotFound, fillOptions, showMessage,
} from './render.js';
import { attachValidation } from './validation.js';
import { listingChecks, registerChecks } from './formRules.js';

const categoryName = (id) => categories.find((category) => category.id === id)?.name ?? 'Other';

// Adds the category name to each listing so the render functions can show it.
const withCategory = (product) => ({ ...product, categoryName: categoryName(product.categoryId) });

const idFromUrl = () => Number(new URLSearchParams(window.location.search).get('id'));

// "2026-12-21T10:00:00.000Z" -> "2026-12-21T18:00" (local time) for <input type="datetime-local">
const toLocalInput = (iso) => {
  const date = new Date(iso);
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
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
      .map(withCategory);

    renderProductList(list, matches);
    count.textContent = `${matches.length} of ${products.length} listings`;
  };

  form.addEventListener('input', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  update();
};

const initDetail = () => {
  const container = document.querySelector('#product-detail');
  const product = products.find((p) => p.id === idFromUrl());

  if (!product) {
    renderNotFound(container);
    return;
  }
  document.title = `${product.name} — IsdaDiretso`;
  renderProductDetail(container, withCategory(product));
};

const initListingForm = () => {
  const form = document.querySelector('#listing-form');
  const message = document.querySelector('#form-message');

  fillOptions(form.elements.categoryId, categories.map(({ id, name }) => ({ value: id, label: name })));
  fillOptions(form.elements.unit, units.map((unit) => ({ value: unit, label: unit })));
  fillOptions(form.elements.image, images.map((path) => ({
    value: path,
    label: path.split('/').pop().replace('.webp', ''),
  })));

  // Edit mode: product-form.html?id=3 fills the form with that listing.
  const existing = products.find((p) => p.id === idFromUrl());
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
    onValid: ({ name }) => {
      showMessage(message, `"${name}" passed every check. (Saving arrives with the server in Activity 5.)`);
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
  'listing-form': initListingForm,
  login: initLogin,
  register: initRegister,
};

pages[document.body.dataset.page]?.();
