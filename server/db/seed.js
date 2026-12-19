// server/db/seed.js
// Creates the database (if needed), rebuilds every table from schema.sql and fills
// them with demo data.   Run:  npm run seed
// WARNING: this deletes all existing data in the IsdaDiretso ITPFE database.
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { config } from '../config/env.js';
import { computeOrderTotals, computeLineTotal, formatOrderNumber } from '../../src/js/logic.js';

const DEMO_PASSWORD = 'Password123!';

// "YYYY-MM-DD" for `days` from today (computer's local date), and 6:00 PM on that day as a Date.
const dateFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};
const deadlineFromNow = (days) => new Date(`${dateFromNow(days)}T18:00:00`);

const categories = ['Fish', 'Shrimp & Prawns', 'Crabs & Lobsters', 'Squid & Octopus', 'Shellfish', 'Seaweed', 'Dried Seafood'];

const users = [
  { fullName: 'System Administrator', email: 'admin@isdadiretso.test', role: 'admin', phone: '09170000001' },
  { fullName: 'Ruben Dela Cruz', email: 'ruben@isdadiretso.test', role: 'seller', phone: '09170000002', businessName: 'Dahican Fresh Catch' },
  { fullName: 'Nena Bautista', email: 'nena@isdadiretso.test', role: 'seller', phone: '09170000003', businessName: 'Matiao Fisherfolk Stall' },
  { fullName: 'Maria Santos', email: 'maria@isdadiretso.test', role: 'customer', phone: '09170000007' },
  { fullName: 'Jose Reyes', email: 'jose@isdadiretso.test', role: 'customer', phone: '09170000008' },
];

// seller = index in `users` + 1 (ids start at 1); category = index in `categories` + 1.
// `day` = days from today when the catch is available; deadline is 6 PM the day before.
const RUBEN = 2;
const NENA = 3;
const products = [
  { seller: RUBEN, category: 1, name: 'Yellowfin Tuna', description: 'Hook-and-line yellowfin tuna, landed early morning. Cleaned and sliced on request.', price: 320, unit: 'kg', min: 1, max: 10, qty: 25, photo: 'tuna', method: 'Hook-and-line', location: 'Pujada Bay, off Dahican', day: 2 },
  { seller: RUBEN, category: 1, name: 'Galunggong (Round Scad)', description: 'Fresh round scad, ideal for frying or paksiw.', price: 180, unit: 'kg', min: 1, max: 15, qty: 30, photo: 'galunggong', method: 'Ring net (pukot)', location: 'Pujada Bay', day: 1 },
  { seller: RUBEN, category: 1, name: 'Bangus (Milkfish)', description: 'Medium-size milkfish, 3–4 pieces per kilo. Can be deboned on request.', price: 200, unit: 'kg', min: 1, max: 10, qty: 20, photo: 'bangus', method: 'Pond-raised', location: 'Matiao fishponds', day: 3 },
  { seller: RUBEN, category: 4, name: 'Fresh Squid (Pusit)', description: 'Medium squid, cleaned on request. Great for adobo or grilling.', price: 280, unit: 'kg', min: 0.5, max: 5, qty: 12, photo: 'squid', method: 'Night jigging', location: 'Dahican coastal waters', day: 2 },
  { seller: RUBEN, category: 3, name: 'Spiny Lobster', description: 'Live spiny lobster, about 400–500 g each. Pre-order at least one day ahead.', price: 650, unit: 'piece', min: 1, max: 6, qty: 8, photo: 'lobster', method: 'Diving / traps', location: 'Dahican reef', day: 3, delivery: false },
  { seller: NENA, category: 2, name: 'Suahe Shrimp', description: 'Fresh suahe shrimp, sorted medium size.', price: 420, unit: 'kg', min: 0.5, max: 5, qty: 15, photo: 'shrimp', method: 'Fine-mesh net', location: 'Matiao estuary', day: 2 },
  { seller: NENA, category: 3, name: 'Alimasag (Blue Crab)', description: 'Fresh blue swimming crab, 4–6 pieces per kilo.', price: 350, unit: 'kg', min: 1, max: 5, qty: 18, photo: 'crab', method: 'Traditional crab pots', location: 'Matiao coastal waters', day: 1 },
  { seller: NENA, category: 6, name: 'Lato Seaweed', description: 'Fresh sea grapes, washed and packed in 250 g packs.', price: 60, unit: 'pack', min: 1, max: 20, qty: 60, photo: 'seaweed', method: 'Hand-harvested', location: 'Matiao seagrass beds', day: 1 },
  { seller: NENA, category: 7, name: 'Dried Danggit', description: 'Sun-dried rabbitfish, 250 g pack.', price: 150, unit: 'pack', min: 1, max: 20, qty: 45, photo: 'dried', method: 'Sun-dried, hook-and-line', location: 'Matiao', day: 5 },
  { seller: NENA, category: 5, name: 'Tahong (Green Mussels)', description: 'Fresh green mussels, cleaned and debearded.', price: 120, unit: 'kg', min: 1, max: 10, qty: 40, photo: 'mussels', method: 'Rope culture', location: 'Matiao bay farm', day: 2 },
  { seller: NENA, category: 1, name: 'Lapu-Lapu (Grouper)', description: 'Reef grouper, whole. Good for steaming or sinigang.', price: 450, unit: 'kg', min: 1, max: 4, qty: 10, photo: 'grouper', method: 'Hook-and-line', location: 'Matiao reef', day: 3 },
];

const seed = async () => {
  const url = new URL(config.databaseUrl);
  const database = url.pathname.slice(1);
  if (!/^\w+$/.test(database)) throw new Error(`Invalid database name in DATABASE_URL: "${database}"`);

  // Connect to the server without choosing a database, so we can create it.
  url.pathname = '/';
  const connection = await mysql.createConnection({ uri: url.toString(), multipleStatements: true, timezone: 'Z' });
  await connection.query("SET time_zone = '+00:00'");
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await connection.query(`USE \`${database}\``);
  await connection.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'));
  console.log(`Rebuilt tables in database "${database}".`);

  await connection.query('INSERT INTO categories (name) VALUES ?', [categories.map((name) => [name])]);

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  await connection.query(
    'INSERT INTO users (full_name, email, password_hash, phone, role, business_name) VALUES ?',
    [users.map((u) => [u.fullName, u.email, passwordHash, u.phone, u.role, u.businessName ?? null])],
  );

  await connection.query(
    `INSERT INTO products (seller_id, category_id, name, description, price, unit, min_order_qty, max_order_qty,
       quantity_available, image, fishing_method, harvest_location, allow_delivery, allow_pickup,
       available_date, preorder_deadline) VALUES ?`,
    [products.map((p) => [
      p.seller, p.category, p.name, p.description, p.price, p.unit, p.min, p.max, p.qty,
      `img/products/${p.photo}.webp`, p.method, p.location, p.delivery ?? true, true,
      dateFromNow(p.day), deadlineFromNow(p.day - 1),
    ])],
  );

  // One pending pre-order for Maria (user 4): 2 kg tuna + 3 packs of lato, delivered.
  const lines = [
    { productId: 1, ...products[0], quantity: 2 },
    { productId: 8, ...products[7], quantity: 3 },
  ].map((l) => ({ ...l, allowDelivery: true, allowPickup: true }));
  const totals = computeOrderTotals(lines, 'delivery');
  const [order] = await connection.query(
    'INSERT INTO orders (customer_id, fulfillment, subtotal, delivery_fee, total) VALUES (?, ?, ?, ?, ?)',
    [4, 'delivery', totals.subtotal, totals.deliveryFee, totals.total],
  );
  await connection.query('UPDATE orders SET order_number = ? WHERE id = ?', [formatOrderNumber(order.insertId, new Date().getFullYear()), order.insertId]);
  await connection.query(
    'INSERT INTO order_items (order_id, product_id, product_name, unit, unit_price, quantity, line_total) VALUES ?',
    [lines.map((l) => [order.insertId, l.productId, l.name, l.unit, l.price, l.quantity, computeLineTotal(l.price, l.quantity)])],
  );
  await connection.query('UPDATE products SET quantity_available = quantity_available - 2 WHERE id = 1');
  await connection.query('UPDATE products SET quantity_available = quantity_available - 3 WHERE id = 8');

  await connection.end();
  console.log(`Seeded ${users.length} users, ${categories.length} categories, ${products.length} listings and 1 order.`);
  console.log(`Every demo account uses the password: ${DEMO_PASSWORD}`);
};

seed().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exit(1);
});
