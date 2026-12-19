// server/utils/params.js
// Helpers for reading numbers from the URL.
import HttpError from './HttpError.js';

// "/api/products/abc" must not reach the database: reject ids that are not positive whole numbers.
export const parseId = (value, label = 'Id') => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, `${label} id must be a positive whole number.`);
  return id;
};

// For optional query values such as ?page=2: use the number if it is valid, otherwise the fallback.
export const positiveIntOr = (value, fallback) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
};
