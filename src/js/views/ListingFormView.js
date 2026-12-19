// src/js/views/ListingFormView.js
// The create / edit listing form.
import View from './View.js';
import { escapeHTML, toLocalInput } from '../helpers.js';
import { attachValidation, showError } from './validation.js';
import { listingChecks } from '../formRules.js';

class ListingFormView extends View {
  get _form() {
    return this._parentElement.querySelector('#listing-form');
  }

  // Fills the three <select> boxes. Only <option>s are added; nothing typed is lost.
  renderOptions({ categories, units, images }) {
    const add = (select, options) => select.insertAdjacentHTML('beforeend', options
      .map(({ value, label }) => `<option value="${escapeHTML(value)}">${escapeHTML(label)}</option>`)
      .join(''));

    const { elements } = this._form;
    add(elements.categoryId, categories.map(({ id, name }) => ({ value: id, label: name })));
    add(elements.unit, units.map((unit) => ({ value: unit, label: unit })));
    add(elements.image, images.map((path) => ({ value: path, label: path.split('/').pop().replace('.webp', '') })));
  }

  // Edit mode: copies an existing listing into the form.
  fill(listing) {
    const { elements } = this._form;
    this._parentElement.querySelector('#form-title').textContent = `Edit: ${listing.name}`;

    ['id', 'name', 'categoryId', 'image', 'description', 'price', 'unit', 'minOrderQty',
      'maxOrderQty', 'quantityAvailable', 'fishingMethod', 'harvestLocation']
      .forEach((key) => { elements[key].value = listing[key] ?? ''; });

    elements.availableDate.value = toLocalInput(listing.availableDate).slice(0, 10);
    elements.preorderDeadline.value = toLocalInput(listing.preorderDeadline);
    elements.allowDelivery.checked = Boolean(listing.allowDelivery);
    elements.allowPickup.checked = Boolean(listing.allowPickup);
  }

  // Publisher: inline prevalidation runs first; handler(values) is called only
  // when every field passes.
  addHandlerSubmit(handler) {
    attachValidation(this._form, { checks: listingChecks, onValid: handler });
  }

  showFieldError(field, message) {
    showError(this._form, field, message);
  }

  showMessage(message, type = 'success') {
    const box = this._parentElement.querySelector('#form-message');
    box.innerHTML = `<p class="alert alert--${type}">${escapeHTML(message)}</p>`;
  }

  setBusy(isBusy) {
    this._form.querySelector('[type="submit"]').disabled = isBusy;
  }

  _generateMarkup() {
    return ''; // the form is static HTML in product-form.html
  }
}

export default new ListingFormView('#listing-section');
