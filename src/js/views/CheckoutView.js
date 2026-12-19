// src/js/views/CheckoutView.js
// The fulfillment choice and the "Place pre-order" button in the cart sidebar.
import View from './View.js';

class CheckoutView extends View {
  get fulfillment() {
    return this._parentElement.elements.fulfillment.value;
  }

  // Publisher: calls handler(fulfillment) when delivery/pickup changes.
  addHandlerFulfillment(handler) {
    this._parentElement.addEventListener('change', ({ target }) => {
      if (target.name === 'fulfillment') handler(target.value);
    });
  }

  // Publisher: calls handler(fulfillment) when the form is submitted.
  addHandlerCheckout(handler) {
    this._parentElement.addEventListener('submit', (event) => {
      event.preventDefault();
      handler(this.fulfillment);
    });
  }

  _generateMarkup() {
    return ''; // the checkout form is static HTML
  }
}

export default new CheckoutView('#checkout-form');
