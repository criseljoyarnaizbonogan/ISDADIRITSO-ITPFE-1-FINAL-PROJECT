// server/routes/products.routes.js
// Every path here is relative to /api/products (see app.js).
// Reading is public; creating needs a seller (or admin) account; changing and
// deleting need a login, and the handler checks that the listing is yours.
import { Router } from 'express';
import {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct,
} from '../controllers/products.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', requireAuth, requireRole('seller', 'admin'), createProduct);
router.put('/:id', requireAuth, updateProduct);
router.delete('/:id', requireAuth, deleteProduct);

export default router;
