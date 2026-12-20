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
import paginationView from './views/PaginationView.js';
import productDetailView from './views/ProductDetailView.js';
import cartView from './views/CartView.js';
import summaryView from './views/SummaryView.js';
import checkoutView from './views/CheckoutView.js';
import MessageView from './views/MessageView.js';
import listingFormView from './views/ListingFormView.js';
import { loginView, registerView } from './views/AuthFormView.js';
import orderListView from './views/OrderListView.js';
import listingTableView from './views/ListingTableView.js';
const cartMessageView = new MessageView('#cart-message');
const ordersMessageView = new MessageView('#orders-message');

const idFromUrl = () => Number(new URLSearchParams(window.location.search).get('id'));

// Sends the user to the login page, and back to `page` after logging in.
const goToLogin = (page) => window.location.assign(`login.html?next=${page}`);

// Only our own pages are allowed as ?next=, so a link cannot send users to another site.
const nextPage = () => {
  const next = new URLSearchParams(window.location.search).get('next') ?? '';
  return /^[a-z-]+\.html$/.test(next) ? next : 'index.html';
};

// Re-throws anything that is not a ValidationError, so real bugs still show in the console.
const expectValidation = (error) => {
  if (!(error instanceof ValidationError)) throw error;
};

/* ---------------- Catalog page ---------------- */

// Loads the current page of listings from the API and shows it.
const loadAndRenderCatalog = async () => {
  productListView.renderSpinner();
  try {
    await model.loadProducts();
    const { products, pagination } = model.state;
    productListView.render(products);
    resultCountView.render({ shown: products.length, total: pagination.total });
    paginationView.render(pagination);
  } catch (error) {
    productListView.renderError(error.message);
    paginationView.clear();
  }
};

const controlFilters = (filters) => {
  model.setFilters(filters);
  loadAndRenderCatalog();
};

const controlPage = (page) => {
  model.setFilters({ page });
  loadAndRenderCatalog();
};

const initCatalog = async () => {
  filterView.addHandlerFilter(controlFilters);
  paginationView.addHandlerPage(controlPage);
  try {
    await model.loadCategories();
    filterView.renderCategories(model.state.categories);
  } catch (error) {
    productListView.renderError(error.message);
    return;
  }
  loadAndRenderCatalog();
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
    productDetailView.showMessage(`Added ${formatQuantity(added, product.unit)} to your pre-order.`);
  } catch (error) {
    expectValidation(error);
    productDetailView.showQuantityError(error.message);
  }
};

const controlDeleteListing = async () => {
  try {
    const { id, name } = model.state.product;
    await model.deleteListing(id);
    navView.updateCartCount(model.state.cart.length);
    productDetailView.renderMessage(`"${name}" was deleted.`);
  } catch (error) {
    productDetailView.showMessage(error.message, 'error');
  }
};

const initDetail = async () => {
  productDetailView.addHandlerQuantity(controlQuantityPreview);
  productDetailView.addHandlerAddToCart(controlAddToCart);
  productDetailView.addHandlerDelete(controlDeleteListing);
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

const controlCheckout = async (fulfillment) => {
  if (!model.state.auth) {
    goToLogin('cart.html');
    return;
  }
  try {
    await model.placeOrder(fulfillment);
    window.location.assign('orders.html');
  } catch (error) {
    // ValidationError from the browser rules, or ApiError from the server (e.g. sold out).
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
    await model.loadCartProducts();
    navView.updateCartCount(model.state.cart.length);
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
    const saved = await model.saveListing(values);
    window.location.assign(`product.html?id=${saved.id}`); // show the saved listing
  } catch (error) {
    // Both the browser rules (ValidationError) and the server (ApiError 400) can name a field.
    if (error.field) listingFormView.showFieldError(error.field, error.message);
    listingFormView.showMessage(error.message, 'error');
    listingFormView.setBusy(false);
  }
};

const initListingForm = async () => {
  if (!model.isSeller()) {
    listingFormView.renderError('Please log in with a seller account to post or edit listings.');
    return;
  }
  listingFormView.addHandlerSubmit(controlSaveListing);
  try {
    await model.loadCategories();
    listingFormView.renderOptions({ categories: model.state.categories, units: UNITS, images: model.state.images });
    const id = idFromUrl();
    if (id) {
      const listing = await model.loadProduct(id);
      if (!listing.canEdit) {
        listingFormView.renderError('You can only edit your own listings.');
        return;
      }
      listingFormView.fill(listing);
    }
  } catch (error) {
    listingFormView.renderError(error.message);
  }
};
/* ---------------- Manage listings page ---------------- */

const controlDeleteMyListing = async (id) => {
  try {
    await model.deleteListing(id);
    navView.updateCartCount(model.state.cart.length);
    await model.loadMyListings();
    listingTableView.render(model.state.myListings);
  } catch (error) {
    listingTableView.renderError(error.message);
  }
};

const initManageListings = async () => {
  if (!model.isSeller()) {
    goToLogin('manage-listings.html');
    return;
  }

  listingTableView.addHandlerDelete(controlDeleteMyListing);
  listingTableView.renderSpinner();

  try {
    await model.loadMyListings();
    listingTableView.render(model.state.myListings);
  } catch (error) {
    listingTableView.renderError(error.message);
  }
};
/* ---------------- My orders page ---------------- */

const controlCancelOrder = async (orderId) => {
  try {
    const order = await model.cancelOrder(orderId);
    orderListView.render(model.state.orders);
    ordersMessageView.renderMessage(`${order.orderNumber} was cancelled.`);
  } catch (error) {
    ordersMessageView.renderMessage(error.message, 'error');
  }
};

const initOrders = async () => {
  if (!model.state.auth) {
    goToLogin('orders.html');
    return;
  }
  orderListView.addHandlerCancel(controlCancelOrder);
  orderListView.renderSpinner();
  try {
    await model.loadMyOrders();
    orderListView.render(model.state.orders);
  } catch (error) {
    orderListView.renderError(error.message);
  }
};

/* ---------------- Login / register pages ---------------- */

// Shared by both forms: run the model action, then go to the next page.
const controlAuth = (view, action) => async (values) => {
  try {
    await action(values);
    window.location.assign(nextPage());
  } catch (error) {
    if (error.field) view.showFieldError(error.field, error.message);
    view.showMessage(error.message, 'error');
  }
};

const initLogin = () => {
  loginView.addHandlerSubmit(controlAuth(loginView, model.login));
};

const initRegister = () => {
  registerView.addRoleToggle();
  registerView.addHandlerSubmit(controlAuth(registerView, model.register));
};

const controlLogout = () => {
  model.logout();
  window.location.assign('index.html');
};

/* ---------------- Start-up ---------------- */

const pages = {
  catalog: initCatalog,
  detail: initDetail,
  cart: initCart,
  orders: initOrders,
  'listing-form': initListingForm,
  'manage-listings': initManageListings,
  login: initLogin,
  register: initRegister,
};

const init = () => {
  model.loadAuth();
  model.loadCart();
  navView.renderAuth(model.state.auth?.user ?? null);
  navView.addHandlerLogout(controlLogout);
  navView.updateCartCount(model.state.cart.length);
  pages[document.body.dataset.page]?.();
};

init();
