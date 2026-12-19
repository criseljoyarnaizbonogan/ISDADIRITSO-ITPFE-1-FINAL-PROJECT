// src/js/views/AuthFormView.js
// The login and register forms. One class, two instances (one per page).
import View from './View.js';
import { escapeHTML } from '../helpers.js';
import { attachValidation } from './validation.js';
import { registerChecks } from '../formRules.js';

class AuthFormView extends View {
  _checks;

  constructor(parentSelector, checks = {}) {
    super(parentSelector);
    this._checks = checks;
  }

  get _form() {
    return this._parentElement.querySelector('form');
  }

  // Register page only: show the business name field when "seller" is chosen.
  addRoleToggle() {
    const businessField = this._parentElement.querySelector('#business-field');
    if (!businessField) return;
    this._form.addEventListener('change', ({ target }) => {
      if (target.name === 'role') businessField.classList.toggle('hidden', target.value !== 'seller');
    });
  }

  // Publisher: handler(values) runs after inline prevalidation passes.
  addHandlerSubmit(handler) {
    attachValidation(this._form, { checks: this._checks, onValid: handler });
  }

  showMessage(message, type = 'success') {
    const box = this._parentElement.querySelector('#form-message');
    box.innerHTML = `<p class="alert alert--${type}">${escapeHTML(message)}</p>`;
  }

  _generateMarkup() {
    return ''; // the forms are static HTML
  }
}

export const loginView = new AuthFormView('#login-section');
export const registerView = new AuthFormView('#register-section', registerChecks);
