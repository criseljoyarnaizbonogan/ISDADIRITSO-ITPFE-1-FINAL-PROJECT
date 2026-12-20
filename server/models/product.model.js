// server/models/product.model.js
// SQL for the products table (seafood listings). Same function names as the
// Activity 5 in-memory store, so the route handlers barely changed.
import { pool } from '../db/pool.js';

// Joined with the seller and the category so the API can show their names.
const SELECT_PRODUCT = `
  SELECT p.*, c.name AS category_name, u.business_name, u.full_name AS seller_full_name
  FROM products p
  JOIN categories c ON c.id = p.category_id
  JOIN users u ON u.id = p.seller_id`;

// Database row (snake_case, 0/1 booleans) -> API object (camelCase, true/false).
const toProduct = (row) => ({
  id: row.id,
  sellerId: row.seller_id,
  sellerName: row.business_name || row.seller_full_name,
  categoryId: row.category_id,
  categoryName: row.category_name,
  name: row.name,
  description: row.description,
  price: row.price,
  unit: row.unit,
  minOrderQty: row.min_order_qty,
  maxOrderQty: row.max_order_qty,
  quantityAvailable: row.quantity_available,
  image: row.image,
  fishingMethod: row.fishing_method,
  harvestLocation: row.harvest_location,
  allowDelivery: Boolean(row.allow_delivery),
  allowPickup: Boolean(row.allow_pickup),
  availableDate: row.available_date,
  preorderDeadline: row.preorder_deadline.toISOString(),
});

// API object -> column values, in the order used by INSERT and UPDATE below.
const toColumns = (listing) => [
  listing.categoryId, listing.name, listing.description, listing.price, listing.unit,
  listing.minOrderQty, listing.maxOrderQty, listing.quantityAvailable, listing.image,
  listing.fishingMethod, listing.harvestLocation, listing.allowDelivery, listing.allowPickup,
  listing.availableDate, new Date(listing.preorderDeadline),
];

export const listProducts = async ({ search = '', categoryId = 0, page = 1, limit = 8 }) => {
  const conditions = [];
  const params = [];
  if (categoryId) {
    conditions.push('p.category_id = ?');
    params.push(categoryId);
  }
  if (search) {
    conditions.push('(p.name LIKE ? OR p.description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM products p ${where}`, params);
  const [rows] = await pool.query(
    `${SELECT_PRODUCT} ${where} ORDER BY p.available_date, p.id LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit],
  );
  return {
    data: rows.map(toProduct),
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
};

export const findProduct = async (id) => {
  const [rows] = await pool.query(`${SELECT_PRODUCT} WHERE p.id = ?`, [id]);
  return rows[0] ? toProduct(rows[0]) : null;
};
// Returns only the listings owned by the specified seller.
export const listProductsForSeller = async (sellerId) => {
  const [rows] = await pool.query(
    `${SELECT_PRODUCT} WHERE p.seller_id = ? ORDER BY p.created_at DESC, p.id DESC`,
    [sellerId],
  );
  return rows.map(toProduct);
};

export const createProduct = async (sellerId, listing) => {
  const [result] = await pool.query(
    `INSERT INTO products (seller_id, category_id, name, description, price, unit, min_order_qty,
       max_order_qty, quantity_available, image, fishing_method, harvest_location, allow_delivery,
       allow_pickup, available_date, preorder_deadline)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [sellerId, ...toColumns(listing)],
  );
  return findProduct(result.insertId);
};

// Returns the updated listing, or null when the id does not exist.
export const updateProduct = async (id, listing) => {
  const [result] = await pool.query(
    `UPDATE products SET category_id = ?, name = ?, description = ?, price = ?, unit = ?,
       min_order_qty = ?, max_order_qty = ?, quantity_available = ?, image = ?, fishing_method = ?,
       harvest_location = ?, allow_delivery = ?, allow_pickup = ?, available_date = ?, preorder_deadline = ?
     WHERE id = ?`,
    [...toColumns(listing), id],
  );
  return result.affectedRows ? findProduct(id) : null;
};

// Returns true when a listing was deleted.
export const deleteProduct = async (id) => {
  const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);
  return result.affectedRows > 0;
};
