// server/middleware/logger.js
// Logs every request once the response has been sent, e.g.
//   GET /api/products?page=1 200 4ms
export default function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
}
