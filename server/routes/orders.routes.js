// server/routes/orders.routes.js
// Every order route needs a logged-in user.
import { Router } from 'express';
import { createOrder, getMyOrders, cancelOrder } from '../controllers/orders.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.post('/', createOrder);
router.get('/mine', getMyOrders);
router.patch('/:id/cancel', cancelOrder);

export default router;
