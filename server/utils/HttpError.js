// server/utils/HttpError.js
// An error that carries an HTTP status code. Route handlers throw it, and the
// error-handling middleware turns it into a JSON response with that status.
export default class HttpError extends Error {
  constructor(status, message, field = null) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.field = field;
  }
}
