// server/routes/products.routes.js
// Every path here is relative to /api/products (see app.js).
import { Router } from 'express';
import {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct,
} from '../controllers/products.controller.js';

const router = Router();

router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

export default router;
