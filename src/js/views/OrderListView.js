// src/js/views/OrderListView.js
// The "My orders" page: one card per pre-order with its items and status.
import View from './View.js';
import { escapeHTML } from '../helpers.js';
import { formatPeso, formatDateTime, formatQuantity } from '../format.js';

class OrderListView extends View {
  // Publisher: asks for confirmation, then calls handler(orderId).
  addHandlerCancel(handler) {
    this._parentElement.addEventListener('click', ({ target }) => {
      const button = target.closest('[data-cancel]');
      if (button && window.confirm('Cancel this pre-order?')) handler(Number(button.dataset.cancel));
    });
  }

  _generateMarkup() {
    if (this._data.length === 0) {
      return '<p class="empty">You have no pre-orders yet. <a href="index.html">Browse the catch</a>.</p>';
    }
    return `<div class="order-list">${this._data.map((order) => this._generateOrder(order)).join('')}</div>`;
  }

  _generateOrder({ id, orderNumber, status, fulfillment, createdAt, items, subtotal, deliveryFee, total, canCancel }) {
    const rows = items.map(({ productName, quantity, unit, unitPrice, lineTotal }) => `
      <tr>
        <td>${escapeHTML(productName)}</td>
        <td class="num">${formatQuantity(quantity, unit)}</td>
        <td class="num">${formatPeso(unitPrice)}</td>
        <td class="num">${formatPeso(lineTotal)}</td>
      </tr>`).join('');

    return `
      <article class="card order">
        <div class="order__head">
          <h2>${escapeHTML(orderNumber)}</h2>
          <span class="status status--${status}">${status}</span>
        </div>
        <p class="small muted">Placed ${formatDateTime(createdAt)} · ${fulfillment === 'delivery' ? 'Delivery' : 'Pickup'}</p>
        <table>
          <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Total</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <dl class="facts">
          <dt>Subtotal</dt><dd>${formatPeso(subtotal)}</dd>
          <dt>Delivery fee</dt><dd>${deliveryFee === 0 ? 'Free' : formatPeso(deliveryFee)}</dd>
          <dt>Total</dt><dd><strong>${formatPeso(total)}</strong></dd>
        </dl>
        ${canCancel ? `<button class="btn btn--outline btn--small" type="button" data-cancel="${id}">Cancel pre-order</button>` : ''}
      </article>`;
  }
}

export default new OrderListView('#order-list');
