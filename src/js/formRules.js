// src/js/formRules.js
// Extra checks that HTML attributes (required, min, pattern…) cannot express.
// Each check receives the form's FormData and returns an error message, or '' when valid.

const num = (data, name) => Number(data.get(name));

export const listingChecks = {
  maxOrderQty: (data) =>
    num(data, 'maxOrderQty') < num(data, 'minOrderQty') ? 'Maximum must not be lower than the minimum order.' : '',

  quantityAvailable: (data) =>
    num(data, 'quantityAvailable') < num(data, 'minOrderQty') ? 'Expected quantity must cover at least one minimum order.' : '',

  availableDate: (data) => {
    const today = new Date().toISOString().slice(0, 10);
    return data.get('availableDate') < today ? 'Choose today or a later date.' : '';
  },

  preorderDeadline: (data) => {
    const deadline = new Date(data.get('preorderDeadline'));
    const available = new Date(`${data.get('availableDate')}T23:59`);
    return deadline > available ? 'The deadline must be on or before the available date.' : '';
  },

  fulfillment: (data) =>
    data.has('allowDelivery') || data.has('allowPickup') ? '' : 'Choose delivery, pickup, or both.',
};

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
