// src/js/format.js
// Display formatting with the built-in Intl API (no DOM, no libraries).
// Formatters are created once and reused, because creating them is slow.

const LOCALE = 'en-PH';
const TIME_ZONE = 'Asia/Manila'; // show Mati City time even on a laptop set to another zone

const pesoFormatter = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'PHP' });
const quantityFormatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: TIME_ZONE,
});
const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: TIME_ZONE,
});

/** 1234.5 -> "₱1,234.50" */
export const formatPeso = (amount) => pesoFormatter.format(amount);

/** "2026-12-21" or an ISO string -> "Mon, Dec 21, 2026" */
export const formatDate = (value) => dateFormatter.format(new Date(value));

/** ISO string -> "Dec 20, 2026, 6:00 PM" */
export const formatDateTime = (value) => dateTimeFormatter.format(new Date(value));

/** (1.5, "kg") -> "1.5 kg" */
export const formatQuantity = (quantity, unit) => `${quantityFormatter.format(quantity)} ${unit}`;
