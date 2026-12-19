// server/app.js
// Builds the Express application. The ORDER of app.use() calls is the order in
// which every request passes through the middleware.
import express from 'express';
import { fileURLToPath } from 'node:url';
import logger from './middleware/logger.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';
import productsRouter from './routes/products.routes.js';
import categoriesRouter from './routes/categories.routes.js';
import authRouter from './routes/auth.routes.js';
import ordersRouter from './routes/orders.routes.js';

const app = express();
const frontEndFolder = fileURLToPath(new URL('../src', import.meta.url));

app.use(logger); // 1. log every request (also the ones that fail later)
app.use(express.json({ limit: '100kb' })); // 2. turn JSON request bodies into req.body
app.use(express.static(frontEndFolder)); // 3. serve the HTML/CSS/JS front end

app.use('/api/products', productsRouter); // 4. REST API
app.use('/api/categories', categoriesRouter);
app.use('/api/auth', authRouter);
app.use('/api/orders', ordersRouter);

app.use(notFound); // 5. nothing matched -> 404
app.use(errorHandler); // 6. any error thrown above -> JSON error response

export default app;
