// server/controllers/orders.controller.js
// Pre-orders. Prices and totals are ALWAYS recalculated here from the database;
// whatever totals the browser shows are never trusted.
import * as orders from '../models/order.model.js';
import { findProduct } from '../models/product.model.js';
import {
  ValidationError, validateQuantity, computeLineTotal, computeOrderTotals, isPreorderOpen, canCancelOrder,
} from '../../src/js/logic.js';
import HttpError from '../utils/HttpError.js';
import { parseId } from '../utils/params.js';

const MAX_ITEMS = 20;

// POST /api/orders   body: { fulfillment: "delivery" | "pickup", items: [{ productId, quantity }] }
export const createOrder = async (req, res) => {
  const { fulfillment, items } = req.body ?? {};
  if (!Array.isArray(items) || items.length === 0) throw new ValidationError('Your pre-order is empty.', 'items');
  if (items.length > MAX_ITEMS) throw new ValidationError(`At most ${MAX_ITEMS} items per order.`, 'items');
  const ids = items.map((item) => Number(item?.productId));
  if (new Set(ids).size !== ids.length) throw new ValidationError('Each listing can appear only once.', 'items');

  const now = new Date();
  const lines = [];
  for (const item of items) {
    const product = await findProduct(parseId(item.productId, 'Listing'));
    if (!product) throw new ValidationError('One of the listings no longer exists.', 'items');
    if (!isPreorderOpen(product.preorderDeadline, now)) {
      throw new ValidationError(`Pre-orders for ${product.name} are closed.`, 'items');
    }
    const quantity = validateQuantity(item.quantity, product);
    lines.push({ ...product, quantity, lineTotal: computeLineTotal(product.price, quantity) });
  }

  const totals = computeOrderTotals(lines, fulfillment); // also checks delivery/pickup is allowed
  const order = await orders.createOrder(req.user.id, fulfillment, lines, totals);
  res.status(201).location(`/api/orders/${order.id}`).json(order);
};

// GET /api/orders/mine
export const getMyOrders = async (req, res) => {
  res.json(await orders.listOrdersForCustomer(req.user.id));
};

// PATCH /api/orders/:id/cancel
export const cancelOrder = async (req, res) => {
  const order = await orders.findOrder(parseId(req.params.id, 'Order'));
  if (!order) throw new HttpError(404, 'Order not found.');
  if (order.customerId !== req.user.id) throw new HttpError(403, 'You can only cancel your own orders.');
  if (!canCancelOrder(order.status)) throw new HttpError(409, `This order is already ${order.status} and can no longer be cancelled.`);
  res.json(await orders.cancelOrder(order.id));
};
