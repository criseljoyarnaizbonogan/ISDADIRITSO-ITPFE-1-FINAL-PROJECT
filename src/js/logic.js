// src/js/logic.js
// IsdaDiretso business rules as PURE functions:
//   - no DOM, no localStorage, no fetch, no hidden clock (the current time is passed in as `now`)
//   - same inputs always give the same output
//   - invalid input throws a ValidationError instead of returning a wrong value
// Because nothing here touches the browser, the server can import this same file.

export const DELIVERY_FEE = 50; // PHP, flat fee per delivered order
export const FREE_DELIVERY_MINIMUM = 1500; // PHP subtotal that earns free delivery
export const FULFILLMENT_TYPES = ['delivery', 'pickup'];
export const UNITS = ['kg', 'pack', 'piece'];

export class ValidationError extends Error {
  constructor(message, field = null) {
    super(message);
    this.name = 'ValidationError';
    this.field = field; // which form field is wrong, so the UI can show the message there
  }
}

const roundMoney = (amount) => Math.round(amount * 100) / 100;

// Converts a value to a finite number or throws.
const toNumber = (value, label, field = null) => {
  const number = typeof value === 'string' ? Number(value.trim()) : Number(value);
  if (value === '' || value === null || value === undefined || !Number.isFinite(number)) {
    throw new ValidationError(`${label} must be a number.`, field);
  }
  return number;
};

// Checkboxes arrive as "on", JSON arrives as true/false, MySQL arrives as 1/0.
const toBoolean = (value) => value === true || value === 1 || value === '1' || value === 'on' || value === 'true';

/** Smallest amount a customer can add: half kilos for kg, whole packs and pieces. */
export const quantityStep = (unit) => {
  if (!UNITS.includes(unit)) throw new ValidationError(`Unknown unit "${unit}".`, 'unit');
  return unit === 'kg' ? 0.5 : 1;
};

/** Checks a quantity against a listing's limits. Returns the quantity as a number. */
export const validateQuantity = (quantity, { minOrderQty, maxOrderQty, quantityAvailable, unit }) => {
  const qty = toNumber(quantity, 'Quantity', 'quantity');
  if (qty <= 0) throw new ValidationError('Quantity must be more than zero.', 'quantity');
  const step = quantityStep(unit);
  if (!Number.isInteger(qty / step)) {
    throw new ValidationError(step === 1 ? `Order whole ${unit}s only.` : `Order in steps of ${step} ${unit}.`, 'quantity');
  }
  if (qty < minOrderQty) throw new ValidationError(`The minimum order is ${minOrderQty} ${unit}.`, 'quantity');
  if (qty > maxOrderQty) throw new ValidationError(`The maximum per order is ${maxOrderQty} ${unit}.`, 'quantity');
  if (qty > quantityAvailable) throw new ValidationError(`Only ${quantityAvailable} ${unit} are left.`, 'quantity');
  return qty;
};

/** price × quantity, rounded to centavos. */
export const computeLineTotal = (price, quantity) => {
  const unitPrice = toNumber(price, 'Price');
  const qty = toNumber(quantity, 'Quantity');
  if (unitPrice < 0) throw new ValidationError('Price cannot be negative.');
  if (qty <= 0) throw new ValidationError('Quantity must be more than zero.');
  return roundMoney(unitPrice * qty);
};

/** Delivery costs a flat fee, free at or above the minimum subtotal; pickup is always free. */
export const computeDeliveryFee = (fulfillment, subtotal) => {
  if (!FULFILLMENT_TYPES.includes(fulfillment)) {
    throw new ValidationError('Choose delivery or pickup.', 'fulfillment');
  }
  const amount = toNumber(subtotal, 'Subtotal');
  if (amount < 0) throw new ValidationError('Subtotal cannot be negative.');
  if (fulfillment === 'pickup') return 0;
  return amount >= FREE_DELIVERY_MINIMUM ? 0 : DELIVERY_FEE;
};

/** Throws if any item's listing does not allow the chosen fulfillment type. */
export const assertFulfillmentAllowed = (fulfillment, items) => {
  const key = fulfillment === 'delivery' ? 'allowDelivery' : 'allowPickup';
  const blocked = items.find((item) => !toBoolean(item[key]));
  if (blocked) {
    throw new ValidationError(`${blocked.name} is not available for ${fulfillment}.`, 'fulfillment');
  }
};

/**
 * Totals for a pre-order.
 * items: [{ name, price, quantity, allowDelivery, allowPickup }]
 * returns { subtotal, deliveryFee, total, itemCount }
 */
export const computeOrderTotals = (items, fulfillment) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ValidationError('Your pre-order is empty.');
  }
  assertFulfillmentAllowed(fulfillment, items);
  const subtotal = roundMoney(items.reduce((sum, { price, quantity }) => sum + computeLineTotal(price, quantity), 0));
  const deliveryFee = computeDeliveryFee(fulfillment, subtotal);
  return { subtotal, deliveryFee, total: roundMoney(subtotal + deliveryFee), itemCount: items.length };
};

/** True while `now` is before the pre-order deadline. */
export const isPreorderOpen = (deadline, now) => {
  const deadlineDate = new Date(deadline);
  if (Number.isNaN(deadlineDate.getTime())) throw new ValidationError('The pre-order deadline is not a valid date.');
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) throw new ValidationError('"now" must be a valid Date.');
  return now < deadlineDate;
};

/**
 * Validates and cleans a seller's listing (from a form or a JSON request body).
 * Returns a new object with proper numbers, booleans and dates.
 * Throws ValidationError(message, field) on the first invalid field.
 */
export const validateListing = (input, now) => {
  const text = (field, label, { min = 0, max }) => {
    const value = String(input[field] ?? '').trim();
    if (value.length < min) throw new ValidationError(min === 1 ? `${label} is required.` : `${label} needs at least ${min} characters.`, field);
    if (value.length > max) throw new ValidationError(`${label} must be at most ${max} characters.`, field);
    return value;
  };

  const name = text('name', 'Product name', { min: 3, max: 150 });
  const description = text('description', 'Description', { max: 1000 });
  const image = text('image', 'Photo', { min: 1, max: 255 });
  const fishingMethod = text('fishingMethod', 'Fishing method', { max: 120 });
  const harvestLocation = text('harvestLocation', 'Harvest location', { max: 150 });

  const categoryId = toNumber(input.categoryId, 'Category', 'categoryId');
  if (!Number.isInteger(categoryId) || categoryId < 1) throw new ValidationError('Choose a category.', 'categoryId');

  const price = toNumber(input.price, 'Price', 'price');
  if (price <= 0 || price > 100000) throw new ValidationError('Price must be between ₱1 and ₱100,000.', 'price');

  const unit = String(input.unit ?? '');
  if (!UNITS.includes(unit)) throw new ValidationError(`Unit must be one of: ${UNITS.join(', ')}.`, 'unit');

  const minOrderQty = toNumber(input.minOrderQty, 'Minimum order', 'minOrderQty');
  const maxOrderQty = toNumber(input.maxOrderQty, 'Maximum per order', 'maxOrderQty');
  const quantityAvailable = toNumber(input.quantityAvailable, 'Expected quantity', 'quantityAvailable');
  if (minOrderQty <= 0) throw new ValidationError('Minimum order must be more than zero.', 'minOrderQty');
  if (maxOrderQty < minOrderQty) throw new ValidationError('Maximum must not be lower than the minimum order.', 'maxOrderQty');
  if (quantityAvailable < minOrderQty) throw new ValidationError('Expected quantity must cover at least one minimum order.', 'quantityAvailable');

  const availableDate = String(input.availableDate ?? '').slice(0, 10);
  const preorderDeadline = new Date(input.preorderDeadline);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(availableDate)) throw new ValidationError('Choose the date the catch is available.', 'availableDate');
  if (new Date(`${availableDate}T23:59:59`) < now) throw new ValidationError('Choose today or a later date.', 'availableDate');
  if (Number.isNaN(preorderDeadline.getTime())) throw new ValidationError('Choose a pre-order deadline.', 'preorderDeadline');
  if (preorderDeadline <= now) throw new ValidationError('The deadline must be in the future.', 'preorderDeadline');
  if (preorderDeadline > new Date(`${availableDate}T23:59:59`)) {
    throw new ValidationError('The deadline must be on or before the available date.', 'preorderDeadline');
  }

  const allowDelivery = toBoolean(input.allowDelivery);
  const allowPickup = toBoolean(input.allowPickup);
  if (!allowDelivery && !allowPickup) throw new ValidationError('Choose delivery, pickup, or both.', 'fulfillment');

  return {
    name, description, image, fishingMethod, harvestLocation, categoryId, price, unit,
    minOrderQty, maxOrderQty, quantityAvailable, availableDate,
    preorderDeadline: preorderDeadline.toISOString(), allowDelivery, allowPickup,
  };
};

/* ---------------- Accounts (Activity 6) ---------------- */

export const ACCOUNT_ROLES = ['customer', 'seller']; // admins are created by the seed script only
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^09\d{9}$/;

/**
 * Validates and cleans a registration form or request body.
 * Returns { fullName, email, phone, role, businessName, password }.
 */
export const validateRegistration = (input) => {
  const fullName = String(input.fullName ?? '').trim();
  const email = String(input.email ?? '').trim().toLowerCase();
  const phone = String(input.phone ?? '').trim();
  const role = String(input.role ?? 'customer');
  const businessName = String(input.businessName ?? '').trim();
  const password = String(input.password ?? '');

  if (fullName.length < 2 || fullName.length > 150) throw new ValidationError('Enter your full name (2–150 characters).', 'fullName');
  if (!EMAIL_PATTERN.test(email) || email.length > 190) throw new ValidationError('Enter a valid email address.', 'email');
  if (phone && !PHONE_PATTERN.test(phone)) throw new ValidationError('Use the format 09171234567.', 'phone');
  if (!ACCOUNT_ROLES.includes(role)) throw new ValidationError('Choose customer or seller.', 'role');
  if (role === 'seller' && (businessName.length < 2 || businessName.length > 150)) {
    throw new ValidationError('Sellers need a business or stall name.', 'businessName');
  }
  if (password.length < 8 || password.length > 72) throw new ValidationError('Use 8 to 72 characters.', 'password');
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) throw new ValidationError('Include at least one letter and one number.', 'password');

  return {
    fullName, email, phone: phone || null, role, businessName: role === 'seller' ? businessName : null, password,
  };
};

/** Checks that a login form has both fields. Returns { email, password }. */
export const validateLogin = (input) => {
  const email = String(input.email ?? '').trim().toLowerCase();
  const password = String(input.password ?? '');
  if (!EMAIL_PATTERN.test(email)) throw new ValidationError('Enter a valid email address.', 'email');
  if (!password) throw new ValidationError('Enter your password.', 'password');
  return { email, password };
};

/* ---------------- Orders (Activity 6) ---------------- */

/** (7, 2026) -> "ISD-2026-0007" */
export const formatOrderNumber = (id, year) => {
  if (!Number.isInteger(id) || id < 1) throw new ValidationError('Order id must be a positive whole number.');
  return `ISD-${year}-${String(id).padStart(4, '0')}`;
};

/** Only orders still waiting for the seller can be cancelled by the customer. */
export const canCancelOrder = (status) => status === 'pending';
