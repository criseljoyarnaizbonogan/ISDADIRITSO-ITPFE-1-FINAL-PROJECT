// server/models/order.model.js
// SQL for orders and order_items. Placing and cancelling an order change several
// tables, so they run inside a TRANSACTION: either every statement succeeds, or
// ROLLBACK undoes all of them.
import { pool } from '../db/pool.js';
import { formatOrderNumber } from '../../src/js/logic.js';
import HttpError from '../utils/HttpError.js';

const toOrder = (row, items) => ({
  id: row.id,
  orderNumber: row.order_number,
  customerId: row.customer_id,
  fulfillment: row.fulfillment,
  subtotal: row.subtotal,
  deliveryFee: row.delivery_fee,
  total: row.total,
  status: row.status,
  createdAt: row.created_at.toISOString(),
  items: items.map((item) => ({
    productId: item.product_id,
    productName: item.product_name,
    unit: item.unit,
    unitPrice: item.unit_price,
    quantity: item.quantity,
    lineTotal: item.line_total,
  })),
});

const itemsFor = async (orderIds) => {
  if (orderIds.length === 0) return [];
  const [rows] = await pool.query('SELECT * FROM order_items WHERE order_id IN (?) ORDER BY id', [orderIds]);
  return rows;
};

export const findOrder = async (id) => {
  const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
  if (!rows[0]) return null;
  return toOrder(rows[0], await itemsFor([id]));
};

export const listOrdersForCustomer = async (customerId) => {
  const [rows] = await pool.query('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC, id DESC', [customerId]);
  const items = await itemsFor(rows.map((r) => r.id));
  return rows.map((row) => toOrder(row, items.filter((item) => item.order_id === row.id)));
};

// lines: [{ id, name, unit, price, quantity, lineTotal }], totals from computeOrderTotals()
export const createOrder = async (customerId, fulfillment, lines, totals) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [order] = await connection.query(
      'INSERT INTO orders (customer_id, fulfillment, subtotal, delivery_fee, total) VALUES (?, ?, ?, ?, ?)',
      [customerId, fulfillment, totals.subtotal, totals.deliveryFee, totals.total],
    );
    const orderId = order.insertId;
    await connection.query('UPDATE orders SET order_number = ? WHERE id = ?', [formatOrderNumber(orderId, new Date().getFullYear()), orderId]);

    for (const line of lines) {
      // Reserve the stock. The WHERE makes this fail if someone else bought it first.
      const [reserved] = await connection.query(
        'UPDATE products SET quantity_available = quantity_available - ? WHERE id = ? AND quantity_available >= ?',
        [line.quantity, line.id, line.quantity],
      );
      if (reserved.affectedRows === 0) throw new HttpError(409, `Not enough ${line.name} left. Please lower the quantity.`);

      await connection.query(
        'INSERT INTO order_items (order_id, product_id, product_name, unit, unit_price, quantity, line_total) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [orderId, line.id, line.name, line.unit, line.price, line.quantity, line.lineTotal],
      );
    }

    await connection.commit();
    return findOrder(orderId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Marks the order cancelled and gives the reserved stock back to the listings.
export const cancelOrder = async (orderId) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [result] = await connection.query(
      "UPDATE orders SET status = 'cancelled' WHERE id = ? AND status = 'pending'",
      [orderId],
    );

    if (result.affectedRows === 0) {
      throw new HttpError(409, 'This order can no longer be cancelled.');
    }

    await connection.query(
      `UPDATE products p JOIN order_items i ON i.product_id = p.id
       SET p.quantity_available = p.quantity_available + i.quantity
       WHERE i.order_id = ?`,
      [orderId],
    );

    await connection.commit();
    return findOrder(orderId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};
