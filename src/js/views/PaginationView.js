// src/js/views/PaginationView.js
// "Previous / Page 1 of 2 / Next" under the catalog grid.
import View from './View.js';

class PaginationView extends View {
  // Publisher: calls handler(pageNumber) when Previous or Next is clicked.
  addHandlerPage(handler) {
    this._parentElement.addEventListener('click', ({ target }) => {
      const button = target.closest('[data-goto]');
      if (button) handler(Number(button.dataset.goto));
    });
  }

  _generateMarkup() {
    const { page, totalPages } = this._data;
    if (totalPages <= 1) return '';
    return `
      <button class="btn btn--outline btn--small" type="button" data-goto="${page - 1}" ${page <= 1 ? 'disabled' : ''}>&larr; Previous</button>
      <span>Page ${page} of ${totalPages}</span>
      <button class="btn btn--outline btn--small" type="button" data-goto="${page + 1}" ${page >= totalPages ? 'disabled' : ''}>Next &rarr;</button>`;
  }
}

export default new PaginationView('#pagination');
