// server/middleware/errorHandler.js
// Error-handling middleware: Express recognises it by its FOUR parameters.
// Every thrown error (or rejected promise in an async handler) ends up here.
import { ValidationError } from '../../src/js/logic.js';
import HttpError from '../utils/HttpError.js';

// `next` is never called here, but Express needs all four parameters to treat this as an error handler.
export default function errorHandler(err, req, res, next) {
  // Business-rule errors from logic.js -> 400 Bad Request, with the field that is wrong.
  if (err instanceof ValidationError) {
    return res.status(400).json({ error: { message: err.message, field: err.field } });
  }
  // Errors we threw on purpose (404, 403…).
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { message: err.message, field: err.field } });
  }
  // A request body that is not valid JSON (thrown by express.json()).
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'The request body is not valid JSON.' } });
  }
  // Anything else is a bug: log the details on the server, send a generic message.
  console.error(err);
  return res.status(500).json({ error: { message: 'Something went wrong on the server.' } });
}
