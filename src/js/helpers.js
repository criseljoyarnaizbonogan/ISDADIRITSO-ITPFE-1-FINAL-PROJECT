// src/js/helpers.js
// Small DOM-free utilities shared by the model, views and controller.

// Escapes text before it is placed inside HTML, so a listing name such as
// "<script>" is shown as text instead of being run by the browser.
export const escapeHTML = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);

// Resolves after `ms` milliseconds (used to simulate a slow network).
export const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

// "2026-12-21T10:00:00.000Z" -> "2026-12-21T18:00" (local time) for <input type="datetime-local">
export const toLocalInput = (iso) => {
  const date = new Date(iso);
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};
