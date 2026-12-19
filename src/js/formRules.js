// src/js/formRules.js
// Extra checks that HTML attributes (required, min, pattern…) cannot express.
// Each check receives the form's FormData and returns an error message, or '' when valid.
import { ValidationError, validateListing, validateRegistration } from './logic.js';

// Business rules are NOT written twice: each check runs the real rule from logic.js
// and keeps the message only if it is about `field`. The rule stops at the first
// problem, so a later field's message appears once the earlier fields are fixed.
const ruleFor = (validate, field) => (data) => {
  try {
    validate(Object.fromEntries(data), new Date());
    return '';
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    return error.field === field ? error.message : '';
  }
};

const checksFor = (validate, fields) =>
  Object.fromEntries(fields.map((field) => [field, ruleFor(validate, field)]));

export const listingChecks = checksFor(validateListing,
  ['maxOrderQty', 'quantityAvailable', 'availableDate', 'preorderDeadline', 'fulfillment']);

export const registerChecks = {
  ...checksFor(validateRegistration, ['fullName', 'email', 'phone', 'businessName', 'password']),
  // Only the browser needs this one: the server never receives confirmPassword.
  confirmPassword: (data) =>
    data.get('confirmPassword') === data.get('password') ? '' : 'Passwords do not match.',
};
