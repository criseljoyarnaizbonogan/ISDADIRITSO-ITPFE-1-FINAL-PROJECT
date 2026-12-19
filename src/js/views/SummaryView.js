// src/js/views/SummaryView.js
// Subtotal, delivery fee and total in the cart sidebar.
import View from './View.js';
import { formatPeso } from '../format.js';

class SummaryView extends View {
  _generateMarkup() {
    const { subtotal, deliveryFee, total } = this._data;
    return `
      <dl class="facts">
        <dt>Subtotal</dt><dd>${formatPeso(subtotal)}</dd>
        <dt>Delivery fee</dt><dd>${deliveryFee === 0 ? 'Free' : formatPeso(deliveryFee)}</dd>
        <dt>Total</dt><dd><strong>${formatPeso(total)}</strong></dd>
      </dl>`;
  }
}

export default new SummaryView('#cart-totals');
