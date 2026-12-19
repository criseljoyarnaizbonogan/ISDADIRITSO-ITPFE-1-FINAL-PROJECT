// src/js/render.js
// Functions that turn listing objects into HTML with template literals.
import { formatPeso, formatDate, formatDateTime, formatQuantity } from './format.js';

// Escapes text before it is placed inside HTML, so a listing name such as
// "<script>" is shown as text instead of being run by the browser.
export const escapeHTML = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);

const deadlineBadge = (isOpen, preorderDeadline) => (isOpen
  ? `<p class="badge badge--open">Order by ${formatDateTime(preorderDeadline)}</p>`
  : '<p class="badge badge--closed">Pre-orders closed</p>');

export const productCard = ({ id, name, price, unit, image, categoryName, sellerName, isOpen, preorderDeadline }) => `
  <article class="card product-card">
    <a href="product.html?id=${id}" tabindex="-1" aria-hidden="true">
      <img src="${escapeHTML(image)}" alt="" width="640" height="480" loading="lazy">
    </a>
    <div class="card__body">
      <p class="tag">${escapeHTML(categoryName)}</p>
      <h3><a href="product.html?id=${id}">${escapeHTML(name)}</a></h3>
      <p class="muted small">${escapeHTML(sellerName)}</p>
      <p class="price">${formatPeso(price)} <span class="muted small">/ ${escapeHTML(unit)}</span></p>
      ${deadlineBadge(isOpen, preorderDeadline)}
    </div>
  </article>`;

export const renderProductList = (container, list) => {
  container.innerHTML = list.length
    ? list.map(productCard).join('')
    : '<p class="empty">No listings match your search. Try another name or category.</p>';
};

const orderPanel = ({ minOrderQty, maxOrderQty, unit, price, allowDelivery, allowPickup, isOpen }) => {
  if (!isOpen) return '<p class="alert alert--info">Pre-orders for this catch are closed.</p>';
  const step = unit === 'kg' ? 0.5 : 1;
  return `
    <form class="order-panel" id="order-form" novalidate>
      <div class="field">
        <label for="quantity">Quantity (${escapeHTML(unit)})</label>
        <input id="quantity" name="quantity" type="number" inputmode="decimal"
          min="${minOrderQty}" max="${maxOrderQty}" step="${step}" value="${minOrderQty}" aria-describedby="quantity-error">
        <p class="field-error" id="quantity-error" aria-live="polite"></p>
      </div>
      <p>Line total: <strong id="line-total">${formatPeso(price * minOrderQty)}</strong></p>
      <p class="small muted">${allowDelivery ? 'Delivery available. ' : 'Pickup only. '}${allowPickup ? 'Pickup available.' : ''}</p>
      <button class="btn" type="submit">Add to pre-order</button>
      <div id="order-message" role="status"></div>
    </form>`;
};

export const renderProductDetail = (container, product) => {
  const {
    id, name, description, price, unit, image, categoryName, sellerName,
    minOrderQty, maxOrderQty, quantityAvailable, allowDelivery, allowPickup,
    fishingMethod, harvestLocation, availableDate, preorderDeadline, isOpen,
  } = product;

  const fulfillment = [allowDelivery && 'Delivery', allowPickup && 'Pickup'].filter(Boolean).join(' or ');

  container.innerHTML = `
    <img src="${escapeHTML(image)}" alt="${escapeHTML(name)}" width="640" height="480">
    <div>
      <p class="tag">${escapeHTML(categoryName)}</p>
      <h1>${escapeHTML(name)}</h1>
      <p class="price">${formatPeso(price)} <span class="muted small">/ ${escapeHTML(unit)}</span></p>
      ${deadlineBadge(isOpen, preorderDeadline)}
      <p>${escapeHTML(description)}</p>
      <dl class="facts">
        <dt>Seller</dt><dd>${escapeHTML(sellerName)}</dd>
        <dt>Available on</dt><dd>${formatDate(availableDate)}</dd>
        <dt>Order limits</dt><dd>${formatQuantity(minOrderQty, unit)} – ${formatQuantity(maxOrderQty, unit)}</dd>
        <dt>Expected stock</dt><dd>${formatQuantity(quantityAvailable, unit)}</dd>
        <dt>Fulfillment</dt><dd>${fulfillment}</dd>
        <dt>Method</dt><dd>${escapeHTML(fishingMethod || '—')}</dd>
        <dt>Caught at</dt><dd>${escapeHTML(harvestLocation || '—')}</dd>
      </dl>
      ${orderPanel(product)}
      <div class="actions">
        <a class="btn btn--outline" href="product-form.html?id=${id}">Edit listing</a>
      </div>
    </div>`;
};

export const renderNotFound = (container) => {
  container.innerHTML = '<p class="empty">That listing does not exist. <a href="index.html">Back to the catalog</a>.</p>';
};

const cartLine = ({ productId, name, image, unit, price, quantity, lineTotal, minOrderQty, maxOrderQty }) => `
  <li class="cart-line">
    <img src="${escapeHTML(image)}" alt="" width="96" height="72">
    <div>
      <h3><a href="product.html?id=${productId}">${escapeHTML(name)}</a></h3>
      <p class="muted small">${formatPeso(price)} / ${escapeHTML(unit)}</p>
    </div>
    <label class="cart-line__qty">
      <span class="small">Qty (${escapeHTML(unit)})</span>
      <input type="number" data-product-id="${productId}" value="${quantity}"
        min="${minOrderQty}" max="${maxOrderQty}" step="${unit === 'kg' ? 0.5 : 1}">
    </label>
    <p class="cart-line__total">${formatPeso(lineTotal)}</p>
    <button class="btn btn--outline btn--small" type="button" data-remove="${productId}">Remove</button>
  </li>`;

export const renderCart = (container, lines) => {
  container.innerHTML = lines.length
    ? `<ul class="cart-lines">${lines.map(cartLine).join('')}</ul>`
    : '<p class="empty">Your pre-order is empty. <a href="index.html">Browse the catch</a>.</p>';
};

export const renderTotals = (container, { subtotal, deliveryFee, total }) => {
  container.innerHTML = `
    <dl class="facts">
      <dt>Subtotal</dt><dd>${formatPeso(subtotal)}</dd>
      <dt>Delivery fee</dt><dd>${deliveryFee === 0 ? 'Free' : formatPeso(deliveryFee)}</dd>
      <dt>Total</dt><dd><strong>${formatPeso(total)}</strong></dd>
    </dl>`;
};

// Fills a <select> with options while keeping its first placeholder option.
export const fillOptions = (select, options) => {
  const html = options
    .map(({ value, label }) => `<option value="${escapeHTML(value)}">${escapeHTML(label)}</option>`)
    .join('');
  select.insertAdjacentHTML('beforeend', html);
};

export const showMessage = (container, text, type = 'success') => {
  container.innerHTML = `<p class="alert alert--${type}">${escapeHTML(text)}</p>`;
};
