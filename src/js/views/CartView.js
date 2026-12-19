// src/js/views/CartView.js
// The list of items in the pre-order cart.
import View from './View.js';
import { escapeHTML } from '../helpers.js';
import { formatPeso } from '../format.js';

class CartView extends View {
  // Publisher: calls handler(productId, quantityText) when a quantity box changes.
  addHandlerQuantity(handler) {
    this._parentElement.addEventListener('input', ({ target }) => {
      if (target.dataset.productId) handler(Number(target.dataset.productId), target.value);
    });
  }

  // Publisher: calls handler(productId) when a Remove button is clicked.
  addHandlerRemove(handler) {
    this._parentElement.addEventListener('click', ({ target }) => {
      const button = target.closest('[data-remove]');
      if (button) handler(Number(button.dataset.remove));
    });
  }

  // Targeted update of one line: the line total and its error message only.
  // The <input> is not re-created, so the customer can keep typing.
  updateLine(productId, { lineTotal, error = '' }) {
    const fields = { [`error-${productId}`]: error };
    if (lineTotal !== undefined) fields[`lineTotal-${productId}`] = lineTotal;
    this.updateFields(fields);
    this._parentElement
      .querySelector(`[data-product-id="${productId}"]`)
      ?.classList.toggle('is-invalid', Boolean(error));
  }

  _generateMarkup() {
    if (this._data.length === 0) {
      return '<p class="empty">Your pre-order is empty. <a href="index.html">Browse the catch</a>.</p>';
    }
    return `<ul class="cart-lines">${this._data.map((line) => this._generateLine(line)).join('')}</ul>`;
  }

  _generateLine({ productId, name, image, unit, price, quantity, lineTotal, minOrderQty, maxOrderQty, quantityStep }) {
    return `
      <li class="cart-line">
        <img src="${escapeHTML(image)}" alt="" width="96" height="72">
        <div>
          <h3><a href="product.html?id=${productId}">${escapeHTML(name)}</a></h3>
          <p class="muted small">${formatPeso(price)} / ${escapeHTML(unit)}</p>
        </div>
        <label class="cart-line__qty">
          <span class="small">Qty (${escapeHTML(unit)})</span>
          <input type="number" inputmode="decimal" data-product-id="${productId}" value="${quantity}"
            min="${minOrderQty}" max="${maxOrderQty}" step="${quantityStep}">
          <span class="field-error" data-field="error-${productId}" aria-live="polite"></span>
        </label>
        <p class="cart-line__total" data-field="lineTotal-${productId}">${formatPeso(lineTotal)}</p>
        <button class="btn btn--outline btn--small" type="button" data-remove="${productId}">Remove</button>
      </li>`;
  }
}

export default new CartView('#cart-items');
