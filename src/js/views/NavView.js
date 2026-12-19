// src/js/views/NavView.js
// The site header: cart count, and which links show for guests, users and sellers.
import View from './View.js';

class NavView extends View {
  updateCartCount(count) {
    this.updateFields({ cartCount: count });
  }

  // user = null for guests. Items are marked data-auth="guest" | "user" | "seller".
  renderAuth(user) {
    const visible = {
      guest: !user,
      user: Boolean(user),
      seller: Boolean(user) && ['seller', 'admin'].includes(user.role),
    };
    this._parentElement.querySelectorAll('[data-auth]').forEach((item) => {
      item.hidden = !visible[item.dataset.auth];
    });
    this.updateFields({ userName: user ? `(${user.fullName.split(' ')[0]})` : '' });
  }

  // Publisher: calls handler() when "Log out" is clicked.
  addHandlerLogout(handler) {
    this._parentElement.addEventListener('click', ({ target }) => {
      if (target.closest('[data-action="logout"]')) handler();
    });
  }

  _generateMarkup() {
    return ''; // the header is static HTML
  }
}

export default new NavView('.site-header');
