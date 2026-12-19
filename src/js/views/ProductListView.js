// src/js/views/ProductListView.js
// Renders the grid of listing cards on the catalog page.
import View from './View.js';
import { escapeHTML } from '../helpers.js';
import { priceTag, deadlineBadge } from './markup.js';

class ProductListView extends View {
  _generateMarkup() {
    if (this._data.length === 0) {
      return '<p class="empty">No listings match your search. Try another name or category.</p>';
    }
    return this._data.map((product) => this._generateCard(product)).join('');
  }

  _generateCard({ id, name, price, unit, image, categoryName, sellerName, isOpen, preorderDeadline }) {
    return `
      <article class="card product-card">
        <a href="product.html?id=${id}" tabindex="-1" aria-hidden="true">
          <img src="${escapeHTML(image)}" alt="" width="640" height="480" loading="lazy">
        </a>
        <div class="card__body">
          <p class="tag">${escapeHTML(categoryName)}</p>
          <h3><a href="product.html?id=${id}">${escapeHTML(name)}</a></h3>
          <p class="muted small">${escapeHTML(sellerName)}</p>
          ${priceTag(price, unit)}
          ${deadlineBadge(isOpen, preorderDeadline)}
        </div>
      </article>`;
  }
}

export default new ProductListView('#product-list');
