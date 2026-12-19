// tests/logic.test.js
// Run with:  node --test tests/
// The business rules are pure functions, so they can be tested without a browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ValidationError, validateQuantity, computeLineTotal, computeDeliveryFee,
  computeOrderTotals, isPreorderOpen, validateListing, quantityStep,
  validateRegistration, formatOrderNumber, canCancelOrder,
} from '../src/js/logic.js';

const tuna = { name: 'Tuna', price: 320, unit: 'kg', minOrderQty: 1, maxOrderQty: 10, quantityAvailable: 6, allowDelivery: true, allowPickup: true };
const lobster = { name: 'Lobster', price: 650, unit: 'piece', minOrderQty: 1, maxOrderQty: 6, quantityAvailable: 8, allowDelivery: false, allowPickup: true };

test('validateQuantity accepts valid quantities and returns a number', () => {
  assert.equal(validateQuantity('2.5', tuna), 2.5);
  assert.equal(validateQuantity(3, lobster), 3);
});

test('validateQuantity throws for invalid quantities', () => {
  assert.throws(() => validateQuantity('abc', tuna), ValidationError);
  assert.throws(() => validateQuantity(0, tuna), /more than zero/);
  assert.throws(() => validateQuantity(0.5, tuna), /minimum/);
  assert.throws(() => validateQuantity(1.3, tuna), /steps of 0.5 kg/);
  assert.throws(() => validateQuantity(8, tuna), /left/);
  assert.throws(() => validateQuantity(1.5, lobster), /whole/);
});

test('computeLineTotal rounds to centavos and rejects bad input', () => {
  assert.equal(computeLineTotal(120.15, 3), 360.45);
  assert.throws(() => computeLineTotal(-1, 2), ValidationError);
  assert.throws(() => computeLineTotal(100, 0), ValidationError);
});

test('computeDeliveryFee follows the fee rules', () => {
  assert.equal(computeDeliveryFee('pickup', 200), 0);
  assert.equal(computeDeliveryFee('delivery', 200), 50);
  assert.equal(computeDeliveryFee('delivery', 1500), 0);
  assert.throws(() => computeDeliveryFee('drone', 200), ValidationError);
});

test('computeOrderTotals adds lines and the delivery fee', () => {
  const totals = computeOrderTotals([{ ...tuna, quantity: 2 }], 'delivery');
  assert.deepEqual(totals, { subtotal: 640, deliveryFee: 50, total: 690, itemCount: 1 });
  assert.throws(() => computeOrderTotals([], 'pickup'), /empty/);
  assert.throws(() => computeOrderTotals([{ ...lobster, quantity: 1 }], 'delivery'), /not available for delivery/);
});

test('isPreorderOpen compares the deadline with the given time', () => {
  const now = new Date('2026-12-19T12:00:00+08:00');
  assert.equal(isPreorderOpen('2026-12-20T18:00:00+08:00', now), true);
  assert.equal(isPreorderOpen('2026-12-18T18:00:00+08:00', now), false);
  assert.throws(() => isPreorderOpen('not a date', now), ValidationError);
});

test('validateListing cleans valid input and names the bad field', () => {
  const now = new Date('2026-12-19T12:00:00+08:00');
  const input = {
    name: ' Yellowfin Tuna ', categoryId: '1', image: 'img/products/tuna.webp', price: '320', unit: 'kg',
    minOrderQty: '1', maxOrderQty: '10', quantityAvailable: '25', availableDate: '2026-12-21',
    preorderDeadline: '2026-12-20T18:00:00+08:00', allowDelivery: 'on',
  };
  const listing = validateListing(input, now);
  assert.equal(listing.name, 'Yellowfin Tuna');
  assert.equal(listing.price, 320);
  assert.equal(listing.allowDelivery, true);
  assert.equal(listing.allowPickup, false);

  assert.throws(() => validateListing({ ...input, price: '0' }, now), (err) => err.field === 'price');
  assert.throws(() => validateListing({ ...input, maxOrderQty: '0.5' }, now), (err) => err.field === 'maxOrderQty');
  assert.throws(() => validateListing({ ...input, allowDelivery: '' }, now), (err) => err.field === 'fulfillment');
});

test('quantityStep is 0.5 for kg and 1 for packs and pieces', () => {
  assert.equal(quantityStep('kg'), 0.5);
  assert.equal(quantityStep('pack'), 1);
  assert.throws(() => quantityStep('ton'), ValidationError);
});

test('validateRegistration cleans input and rejects bad values', () => {
  const ok = validateRegistration({ fullName: ' Maria Santos ', email: 'Maria@Example.com', role: 'customer', password: 'secret123' });
  assert.equal(ok.email, 'maria@example.com');
  assert.equal(ok.businessName, null);
  assert.throws(() => validateRegistration({ ...ok, password: 'short1' }), (e) => e.field === 'password');
  assert.throws(() => validateRegistration({ ...ok, password: 'lettersonly' }), (e) => e.field === 'password');
  assert.throws(() => validateRegistration({ ...ok, role: 'seller', password: 'secret123' }), (e) => e.field === 'businessName');
  assert.throws(() => validateRegistration({ ...ok, role: 'admin', password: 'secret123' }), (e) => e.field === 'role');
  assert.throws(() => validateRegistration({ ...ok, phone: '12345', password: 'secret123' }), (e) => e.field === 'phone');
});

test('formatOrderNumber and canCancelOrder', () => {
  assert.equal(formatOrderNumber(7, 2026), 'ISD-2026-0007');
  assert.throws(() => formatOrderNumber(0, 2026), ValidationError);
  assert.equal(canCancelOrder('pending'), true);
  assert.equal(canCancelOrder('confirmed'), false);
});
