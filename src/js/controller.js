// src/js/controller.js
// The CONTROLLER connects the model and the views (publisher–subscriber):
//   - views publish user events through their addHandler… methods
//   - the controller's control… functions subscribe to those events,
//     ask the model to change the state, then tell the views what to show.
// Views never import the model, and the model never imports a view.
import * as model from './model.js';
import { ValidationError, UNITS } from './logic.js';
import { formatPeso, formatQuantity } from './format.js';
import navView from './views/NavView.js';
import filterView from './views/FilterView.js';
import productListView from './views/ProductListView.js';
import resultCountView from './views/ResultCountView.js';
import productDetailView from './views/ProductDetailView.js';
import cartView from './views/CartView.js';
import summaryView from './views/SummaryView.js';
import checkoutView from './views/CheckoutView.js';
import MessageView from './views/MessageView.js';
import listingFormView from './views/ListingFormView.js';
import { loginView, registerView } from './views/AuthFormView.js';

const cartMessageView = new MessageView('#cart-message');

const idFromUrl = () => Number(new URLSearchParams(window.location.search).get('id'));

// Re-throws anything that is not a ValidationError, so real bugs still show in the console.
const expectValidation = (error) => {
  if (!(error instanceof ValidationError)) throw error;
};

/* ---------------- Catalog page ---------------- */

const renderCatalog = () => {
  const matches = model.getFilteredProducts();
  productListView.render(matches);
  resultCountView.render({ shown: matches.length, total: model.state.products.length });
};

const controlFilters = (filters) => {
  model.setFilters(filters);
  renderCatalog();
};

const initCatalog = async () => {
  filterView.addHandlerFilter(controlFilters);
  productListView.renderSpinner();
  try {
    await model.loadCatalog();
    filterView.renderCategories(model.state.categories);
    renderCatalog();
  } catch (error) {
    productListView.renderError(error.message);
  }
};

/* ---------------- Listing details page ---------------- */

const controlQuantityPreview = (quantity) => {
  try {
    const total = model.previewLineTotal(model.state.product, quantity);
    productDetailView.updateLineTotal(formatPeso(total));
    productDetailView.showQuantityError('');
  } catch (error) {
    expectValidation(error);
    productDetailView.updateLineTotal('—');
    productDetailView.showQuantityError(error.message);
  }
};

const controlAddToCart = (quantity) => {
  try {
    const { product } = model.state;
    const added = model.addToCart(product, quantity);
    navView.updateCartCount(model.state.cart.length);
    productDetailView.showOrderMessage(`Added ${formatQuantity(added, product.unit)} to your pre-order.`);
  } catch (error) {
    expectValidation(error);
    productDetailView.showQuantityError(error.message);
  }
};

const initDetail = async () => {
  productDetailView.addHandlerQuantity(controlQuantityPreview);
  productDetailView.addHandlerAddToCart(controlAddToCart);
  productDetailView.renderSpinner();
  try {
    const product = await model.loadProduct(idFromUrl());
    document.title = `${product.name} — IsdaDiretso`;
    productDetailView.render(product);
  } catch (error) {
    productDetailView.renderError(error.message);
  }
};

/* ---------------- Cart page ---------------- */

const renderCartTotals = () => {
  try {
    summaryView.render(model.getCartTotals(checkoutView.fulfillment));
    cartMessageView.clear();
  } catch (error) {
    expectValidation(error);
    summaryView.clear();
    cartMessageView.renderMessage(error.message, 'error');
  }
};

const controlCartQuantity = (productId, quantity) => {
  try {
    const line = model.updateCartQuantity(productId, quantity);
    cartView.updateLine(productId, { lineTotal: formatPeso(line.lineTotal) });
    renderCartTotals();
  } catch (error) {
    expectValidation(error);
    cartView.updateLine(productId, { error: error.message });
  }
};

const controlRemoveFromCart = (productId) => {
  model.removeFromCart(productId);
  cartView.render(model.getCartLines());
  navView.updateCartCount(model.state.cart.length);
  renderCartTotals();
};

const controlCheckout = (fulfillment) => {
  try {
    const { total } = model.getCartTotals(fulfillment);
    cartMessageView.renderMessage(`Your pre-order total is ${formatPeso(total)}. (Placing orders needs an account — Activity 6.)`, 'info');
  } catch (error) {
    expectValidation(error);
    cartMessageView.renderMessage(error.message, 'error');
  }
};

const initCart = async () => {
  cartView.addHandlerQuantity(controlCartQuantity);
  cartView.addHandlerRemove(controlRemoveFromCart);
  checkoutView.addHandlerFulfillment(renderCartTotals);
  checkoutView.addHandlerCheckout(controlCheckout);
  cartView.renderSpinner();
  try {
    await model.loadCatalog();
    cartView.render(model.getCartLines());
    renderCartTotals();
  } catch (error) {
    cartView.renderError(error.message);
  }
};

/* ---------------- Create / edit listing page ---------------- */

const controlSaveListing = async (values) => {
  listingFormView.setBusy(true);
  try {
    const listing = await model.saveListing(values);
    listingFormView.showMessage(`Saved "${listing.name}" at ${formatPeso(listing.price)} per ${listing.unit}. (Kept in memory until the page reloads — the server arrives in Activity 5.)`);
  } catch (error) {
    if (error instanceof ValidationError) listingFormView.showFieldError(error.field, error.message);
    listingFormView.showMessage(error.message, 'error');
  } finally {
    listingFormView.setBusy(false);
  }
};

const initListingForm = async () => {
  listingFormView.addHandlerSubmit(controlSaveListing);
  try {
    await model.loadCatalog();
    listingFormView.renderOptions({ categories: model.state.categories, units: UNITS, images: model.state.images });
    const id = idFromUrl();
    if (id) listingFormView.fill(await model.loadProduct(id));
  } catch (error) {
    listingFormView.renderError(error.message);
  }
};

/* ---------------- Login / register pages ---------------- */

const initLogin = () => {
  loginView.addHandlerSubmit(({ email }) => {
    loginView.showMessage(`Form is valid for ${email}. (Login arrives in Activity 6.)`, 'info');
  });
};

const initRegister = () => {
  registerView.addRoleToggle();
  registerView.addHandlerSubmit(({ fullName }) => {
    registerView.showMessage(`Thanks, ${fullName}! The form is valid. (Accounts are saved in Activity 6.)`, 'info');
  });
};

/* ---------------- Start-up ---------------- */

const pages = {
  catalog: initCatalog,
  detail: initDetail,
  cart: initCart,
  'listing-form': initListingForm,
  login: initLogin,
  register: initRegister,
};

const init = () => {
  model.loadCart();
  navView.updateCartCount(model.state.cart.length);
  pages[document.body.dataset.page]?.();
};

init();
