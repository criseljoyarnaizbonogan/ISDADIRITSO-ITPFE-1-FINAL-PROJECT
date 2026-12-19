// src/js/formRules.js
// Extra checks that HTML attributes (required, min, pattern…) cannot express.
// Each check receives the form's FormData and returns an error message, or '' when valid.
import { ValidationError, validateListing } from './logic.js';

// Listing rules are NOT written twice: each check runs the real business rule
// (validateListing in logic.js) and keeps the message only if it is about `field`.
// validateListing stops at the first problem, so a later field's message appears
// once the earlier fields are fixed.
const listingRule = (field) => (data) => {
  try {
    validateListing(Object.fromEntries(data), new Date());
    return '';
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    return error.field === field ? error.message : '';
  }
};

export const listingChecks = Object.fromEntries(
  ['maxOrderQty', 'quantityAvailable', 'availableDate', 'preorderDeadline', 'fulfillment']
    .map((field) => [field, listingRule(field)]),
);

export const registerChecks = {
  password: (data) => {
    const password = data.get('password');
    return /[A-Za-z]/.test(password) && /\d/.test(password) ? '' : 'Include at least one letter and one number.';
  },

  confirmPassword: (data) =>
    data.get('confirmPassword') === data.get('password') ? '' : 'Passwords do not match.',

  businessName: (data) =>
    data.get('role') === 'seller' && !data.get('businessName').trim() ? 'Sellers need a business or stall name.' : '',
};
