
import View from './View.js';
import { escapeHTML } from '../helpers.js';
import { formatPeso, formatQuantity } from '../format.js';

class ListingTableView extends View {
  addHandlerDelete(handler) {
    this._parentElement.addEventListener('click', ({ target }) => {
      const button = target.closest('[data-delete-listing]');
      if (button && window.confirm('Delete this listing?')) {
        handler(Number(button.dataset.deleteListing));
      }
    });
  }

  _generateMarkup() {
    if (this._data.length === 0) {
      return `
        <p class="empty">
          You have no listings yet.
          <a href="product-form.html">Add your first listing</a>.
        </p>`;
    }

    return `
      <div class="order-list">
        ${this._data.map((product) => this._generateListing(product)).join('')}
      </div>`;
  }

  _generateListing(product) {
    const {
      id, name, categoryName, price, unit, quantityAvailable,
      minOrderQty, maxOrderQty, availableDate,
    } = product;

    return `
      <article class="card order">
        <div class="order__head">
          <h2>${escapeHTML(name)}</h2>
          <span class="status">Listing #${id}</span>
        </div>
        <p class="small muted">${escapeHTML(categoryName || 'Seafood')}</p>
        <dl class="facts">
          <dt>Price</dt>
          <dd>${formatPeso(price)} / ${escapeHTML(unit)}</dd>
          <dt>Available stock</dt>
          <dd>${formatQuantity(quantityAvailable, unit)}</dd>
          <dt>Minimum order</dt>
          <dd>${formatQuantity(minOrderQty, unit)}</dd>
          <dt>Maximum order</dt>
          <dd>${formatQuantity(maxOrderQty, unit)}</dd>
          <dt>Available date</dt>
          <dd>${escapeHTML(String(availableDate || 'Not specified'))}</dd>
        </dl>
        <div class="actions">
          <a class="btn btn--outline btn--small" href="product-form.html?id=${id}">Edit</a>
          <button class="btn btn--outline btn--small" type="button"
            data-delete-listing="${id}">Delete</button>
        </div>
      </article>`;
  }
}

export default new ListingTableView('#listing-table');
