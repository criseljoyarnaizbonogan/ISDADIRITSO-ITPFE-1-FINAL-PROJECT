// src/js/views/View.js
// Base class for every view. A view owns one part of the page (its parent element)
// and is the only code that touches that part of the DOM.
// Child classes implement _generateMarkup() and add their own addHandler… methods.
import { escapeHTML } from '../helpers.js';

export default class View {
  _parentElement = null;
  _data = null;

  constructor(parentSelector) {
    this._parentElement = document.querySelector(parentSelector);
  }

  // True when this view's element exists on the current page.
  get isOnPage() {
    return this._parentElement !== null;
  }

  // Replaces the view's content with fresh markup built from `data`.
  render(data) {
    this._data = data;
    this._parentElement.innerHTML = this._generateMarkup();
  }

  // Targeted update: changes only the text of elements marked data-field="key",
  // so inputs, focus and typed values elsewhere in the view are left alone.
  updateFields(fields) {
    Object.entries(fields).forEach(([key, text]) => {
      this._parentElement.querySelectorAll(`[data-field="${key}"]`).forEach((el) => {
        el.textContent = text;
      });
    });
  }

  renderSpinner() {
    this._parentElement.innerHTML = `
      <div class="spinner" role="status">
        <span class="spinner__circle" aria-hidden="true"></span>
        <span>Loading…</span>
      </div>`;
  }

  renderError(message = 'Something went wrong. Please try again.') {
    this._parentElement.innerHTML = `<p class="alert alert--error" role="alert">${escapeHTML(message)}</p>`;
  }

  renderMessage(message, type = 'success') {
    this._parentElement.innerHTML = `<p class="alert alert--${type}">${escapeHTML(message)}</p>`;
  }

  // Writes a message into the view's own status box (the element marked data-message),
  // leaving the rest of the view, such as a half-filled form, untouched.
  showMessage(message, type = 'success') {
    const box = this._parentElement.querySelector('[data-message]');
    box.innerHTML = `<p class="alert alert--${type}">${escapeHTML(message)}</p>`;
  }

  clear() {
    this._parentElement.innerHTML = '';
  }

  _generateMarkup() {
    throw new Error(`${this.constructor.name} must implement _generateMarkup()`);
  }
}
