// server/middleware/notFound.js
// Runs only when no route and no static file matched the request.
export default function notFound(req, res) {
  res.status(404).json({ error: { message: `Not found: ${req.method} ${req.originalUrl}` } });
}
