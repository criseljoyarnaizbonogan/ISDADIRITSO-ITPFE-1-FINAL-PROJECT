// src/js/helpers.js
// Small DOM-free utilities shared by the model, views and controller.
import { REQUEST_TIMEOUT_MS } from './config.js';

// Escapes text before it is placed inside HTML, so a listing name such as
// "<script>" is shown as text instead of being run by the browser.
export const escapeHTML = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);

// An error from the API. `status` is the HTTP status; `field` names the form field
// the server rejected (when the server says which one).
export class ApiError extends Error {
  constructor(message, status, field = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.field = field;
  }
}

// One place for every fetch call: sends JSON (and the login token, if any), gives up
// after REQUEST_TIMEOUT_MS, and turns error responses ({ error: { message, field } })
// into an ApiError.
const request = async (url, { method = 'GET', body, token } = {}) => {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const message = error.name === 'TimeoutError'
      ? 'The server took too long to answer. Please try again.'
      : 'Cannot reach the server. Is it running?';
    throw new ApiError(message, 0);
  }

  if (response.status === 204) return null; // No Content (e.g. after DELETE)
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(data?.error?.message ?? `Request failed (${response.status}).`, response.status, data?.error?.field);
  }
  return data;
};

export const getJSON = (url, token) => request(url, { token });
export const sendJSON = (url, method, body, token) => request(url, { method, body, token });

// "2026-12-21T10:00:00.000Z" -> "2026-12-21T18:00" (local time) for <input type="datetime-local">
export const toLocalInput = (iso) => {
  const date = new Date(iso);
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};
