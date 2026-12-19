// src/js/views/NavView.js
// The site header. Shows how many listings are in the pre-order cart.
import View from './View.js';

class NavView extends View {
  updateCartCount(count) {
    this.updateFields({ cartCount: count });
  }

  _generateMarkup() {
    return ''; // the header is static HTML
  }
}

export default new NavView('.site-header');
