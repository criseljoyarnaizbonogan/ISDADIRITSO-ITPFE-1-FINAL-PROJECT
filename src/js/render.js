// src/js/render.js
// Functions that turn listing objects into HTML with template literals.

// Escapes text before it is placed inside HTML, so a listing name such as
// "<script>" is shown as text instead of being run by the browser.
export const escapeHTML = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);

// Simple peso display. (Activity 2 replaces this with Intl.NumberFormat.)
const peso = (amount) => `₱${Number(amount).toFixed(2)}`;

// Simple date display. (Activity 2 replaces this with Intl.DateTimeFormat.)
const shortDate = (iso) => new Date(iso).toDateString();

export const productCard = ({ id, name, price, unit, image, categoryName, sellerName }) => `
  <article class="card product-card">
    <a href="product.html?id=${id}" tabindex="-1" aria-hidden="true">
      <img src="${escapeHTML(image)}" alt="" width="640" height="480" loading="lazy">
    </a>
    <div class="card__body">
      <p class="tag">${escapeHTML(categoryName)}</p>
      <h3><a href="product.html?id=${id}">${escapeHTML(name)}</a></h3>
      <p class="muted small">${escapeHTML(sellerName)}</p>
      <p class="price">${peso(price)} <span class="muted small">/ ${escapeHTML(unit)}</span></p>
    </div>
  </article>`;

export const renderProductList = (container, list) => {
  container.innerHTML = list.length
    ? list.map(productCard).join('')
    : '<p class="empty">No listings match your search. Try another name or category.</p>';
};

export const renderProductDetail = (container, product) => {
  const {
    id, name, description, price, unit, image, categoryName, sellerName,
    minOrderQty, maxOrderQty, quantityAvailable, allowDelivery, allowPickup,
    fishingMethod, harvestLocation, availableDate, preorderDeadline,
  } = product;

  const fulfillment = [allowDelivery && 'Delivery', allowPickup && 'Pickup'].filter(Boolean).join(' or ');

  container.innerHTML = `
    <img src="${escapeHTML(image)}" alt="${escapeHTML(name)}" width="640" height="480">
    <div>
      <p class="tag">${escapeHTML(categoryName)}</p>
      <h1>${escapeHTML(name)}</h1>
      <p class="price">${peso(price)} <span class="muted small">/ ${escapeHTML(unit)}</span></p>
      <p>${escapeHTML(description)}</p>
      <dl class="facts">
        <dt>Seller</dt><dd>${escapeHTML(sellerName)}</dd>
        <dt>Available on</dt><dd>${shortDate(availableDate)}</dd>
        <dt>Order by</dt><dd>${shortDate(preorderDeadline)}</dd>
        <dt>Order limits</dt><dd>${minOrderQty}–${maxOrderQty} ${escapeHTML(unit)}</dd>
        <dt>Expected stock</dt><dd>${quantityAvailable} ${escapeHTML(unit)}</dd>
        <dt>Fulfillment</dt><dd>${fulfillment}</dd>
        <dt>Method</dt><dd>${escapeHTML(fishingMethod || '—')}</dd>
        <dt>Caught at</dt><dd>${escapeHTML(harvestLocation || '—')}</dd>
      </dl>
      <div class="actions">
        <a class="btn btn--outline" href="product-form.html?id=${id}">Edit listing</a>
      </div>
    </div>`;
};

export const renderNotFound = (container) => {
  container.innerHTML = '<p class="empty">That listing does not exist. <a href="index.html">Back to the catalog</a>.</p>';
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
