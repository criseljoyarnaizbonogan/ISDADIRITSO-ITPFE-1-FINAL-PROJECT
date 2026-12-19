// src/js/views/FilterView.js
// The search box and category filter. This view is never re-rendered, so what the
// user typed stays in the box while the product list below changes.
import View from './View.js';
import { escapeHTML } from '../helpers.js';
import { SEARCH_DELAY_MS } from '../config.js';

class FilterView extends View {
  // Adds one <option> per category after the "All categories" option.
  renderCategories(categories) {
    const select = this._parentElement.elements.category;
    const options = categories
      .map(({ id, name }) => `<option value="${id}">${escapeHTML(name)}</option>`)
      .join('');
    select.insertAdjacentHTML('beforeend', options);
  }

  // Publisher: calls handler({ search, categoryId }) whenever a filter changes.
  // Typing is "debounced": the handler runs once the user pauses, not on every
  // key, so we do not send one request per letter.
  addHandlerFilter(handler) {
    const form = this._parentElement;
    let timer;
    const publish = () => handler({
      search: form.elements.search.value,
      categoryId: Number(form.elements.category.value),
    });

    form.addEventListener('input', ({ target }) => {
      clearTimeout(timer);
      if (target.name === 'search') timer = setTimeout(publish, SEARCH_DELAY_MS);
      else publish();
    });
    form.addEventListener('submit', (event) => event.preventDefault());
  }

  _generateMarkup() {
    return ''; // the filter form is static HTML; this view only reads and adds options
  }
}

export default new FilterView('#filter-form');
