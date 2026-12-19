// src/js/views/markup.js
// Small markup pieces shared by more than one view.
import { escapeHTML } from '../helpers.js';
import { formatPeso, formatDateTime } from '../format.js';

export const priceTag = (price, unit) =>
  `<p class="price">${formatPeso(price)} <span class="muted small">/ ${escapeHTML(unit)}</span></p>`;

export const deadlineBadge = (isOpen, preorderDeadline) => (isOpen
  ? `<p class="badge badge--open">Order by ${formatDateTime(preorderDeadline)}</p>`
  : '<p class="badge badge--closed">Pre-orders closed</p>');
