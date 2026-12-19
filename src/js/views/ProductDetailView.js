// src/js/views/ProductDetailView.js
// The listing details page, including the "Add to pre-order" panel.
import View from './View.js';
import { escapeHTML } from '../helpers.js';
import { formatDate, formatPeso, formatQuantity } from '../format.js';
import { priceTag, deadlineBadge } from './markup.js';

class ProductDetailView extends View {
  // Publisher: calls handler(quantityText) on every keystroke in the quantity box.
  addHandlerQuantity(handler) {
    this._parentElement.addEventListener('input', ({ target }) => {
      if (target.name === 'quantity') handler(target.value);
    });
  }

  // Publisher: calls handler(quantityText) when the order panel is submitted.
  addHandlerAddToCart(handler) {
    this._parentElement.addEventListener('submit', (event) => {
      if (event.target.id !== 'order-form') return;
      event.preventDefault();
      handler(event.target.elements.quantity.value);
    });
  }

  // Publisher: asks the user to confirm, then calls handler() to delete the listing.
  addHandlerDelete(handler) {
    this._parentElement.addEventListener('click', ({ target }) => {
      if (!target.closest('[data-action="delete"]')) return;
      if (window.confirm(`Delete "${this._data.name}"? This cannot be undone.`)) handler();
    });
  }

  // Targeted updates: only these small elements change; the quantity input keeps
  // its value and focus while the customer types.
  updateLineTotal(text) {
    this.updateFields({ lineTotal: text });
  }

  showQuantityError(message) {
    this.updateFields({ quantityError: message });
    this._parentElement.querySelector('#quantity')?.classList.toggle('is-invalid', Boolean(message));
  }

  _generateMarkup() {
    const {
      id, name, description, price, unit, image, categoryName, sellerName,
      minOrderQty, maxOrderQty, quantityAvailable, allowDelivery, allowPickup,
      fishingMethod, harvestLocation, availableDate, preorderDeadline, isOpen, canEdit,
    } = this._data;

    const fulfillment = [allowDelivery && 'Delivery', allowPickup && 'Pickup'].filter(Boolean).join(' or ');

    return `
      <img src="${escapeHTML(image)}" alt="${escapeHTML(name)}" width="640" height="480">
      <div>
        <p class="tag">${escapeHTML(categoryName)}</p>
        <h1>${escapeHTML(name)}</h1>
        ${priceTag(price, unit)}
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
        ${isOpen ? this._generateOrderPanel() : '<p class="alert alert--info">Pre-orders for this catch are closed.</p>'}
        ${canEdit ? `
        <div class="actions">
          <a class="btn btn--outline" href="product-form.html?id=${id}">Edit listing</a>
          <button class="btn btn--danger" type="button" data-action="delete">Delete listing</button>
        </div>` : ''}
      </div>`;
  }

  _generateOrderPanel() {
    const { minOrderQty, maxOrderQty, unit, price, allowDelivery, quantityStep } = this._data;
    return `
      <form class="order-panel" id="order-form" novalidate>
        <div class="field">
          <label for="quantity">Quantity (${escapeHTML(unit)})</label>
          <input id="quantity" name="quantity" type="number" inputmode="decimal"
            min="${minOrderQty}" max="${maxOrderQty}" step="${quantityStep}" value="${minOrderQty}" aria-describedby="quantity-error">
          <p class="field-error" id="quantity-error" data-field="quantityError" aria-live="polite"></p>
        </div>
        <p>Line total: <strong data-field="lineTotal">${formatPeso(price * minOrderQty)}</strong></p>
        <p class="small muted">${allowDelivery ? 'Delivery or pickup.' : 'Pickup only.'}</p>
        <button class="btn" type="submit">Add to pre-order</button>
        <div id="order-message" data-message role="status"></div>
      </form>`;
  }
}

export default new ProductDetailView('#product-detail');
