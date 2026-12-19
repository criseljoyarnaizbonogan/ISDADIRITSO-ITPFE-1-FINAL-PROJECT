-- server/db/schema.sql
-- IsdaDiretso (ITPFE 1) database. Run by `npm run seed`, which drops and recreates every table.
-- Uses its own database name (see DATABASE_URL), so the PHP capstone database is not touched.

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(150) NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash CHAR(60)     NOT NULL,             -- bcrypt hash, never the password itself
  phone         VARCHAR(20)  NULL,
  role          ENUM('customer', 'seller', 'admin') NOT NULL DEFAULT 'customer',
  business_name VARCHAR(150) NULL,                 -- sellers only
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categories (
  id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- The main resource: a seller's listing of expected catch. Each listing belongs to one user.
CREATE TABLE products (
  id                 INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  seller_id          INT UNSIGNED  NOT NULL,
  category_id        INT UNSIGNED  NOT NULL,
  name               VARCHAR(150)  NOT NULL,
  description        VARCHAR(1000) NOT NULL DEFAULT '',
  price              DECIMAL(10,2) NOT NULL,
  unit               ENUM('kg', 'pack', 'piece') NOT NULL DEFAULT 'kg',
  min_order_qty      DECIMAL(8,2)  NOT NULL DEFAULT 1,
  max_order_qty      DECIMAL(8,2)  NOT NULL,
  quantity_available DECIMAL(10,2) NOT NULL,
  image              VARCHAR(255)  NOT NULL,
  fishing_method     VARCHAR(120)  NOT NULL DEFAULT '',
  harvest_location   VARCHAR(150)  NOT NULL DEFAULT '',
  allow_delivery     BOOLEAN       NOT NULL DEFAULT TRUE,
  allow_pickup       BOOLEAN       NOT NULL DEFAULT TRUE,
  available_date     DATE          NOT NULL,
  preorder_deadline  DATETIME      NOT NULL,         -- UTC
  created_at         DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_seller   FOREIGN KEY (seller_id)   REFERENCES users(id)      ON DELETE CASCADE,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  CONSTRAINT chk_products_price   CHECK (price > 0),
  CONSTRAINT chk_products_qty     CHECK (quantity_available >= 0),
  INDEX idx_products_listing (category_id, available_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- A customer's pre-order. One user has many orders.
CREATE TABLE orders (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(20)   NULL UNIQUE,             -- ISD-YYYY-#### (set right after insert)
  customer_id  INT UNSIGNED  NOT NULL,
  fulfillment  ENUM('delivery', 'pickup') NOT NULL,
  subtotal     DECIMAL(10,2) NOT NULL,
  delivery_fee DECIMAL(10,2) NOT NULL,
  total        DECIMAL(10,2) NOT NULL,
  status       ENUM('pending', 'confirmed', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_orders_customer (customer_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Lines of an order. Name, unit and price are copied ("snapshot") so the order
-- still reads correctly if the seller later edits or deletes the listing.
CREATE TABLE order_items (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id     INT UNSIGNED  NOT NULL,
  product_id   INT UNSIGNED  NULL,
  product_name VARCHAR(150)  NOT NULL,
  unit         VARCHAR(10)   NOT NULL,
  unit_price   DECIMAL(10,2) NOT NULL,
  quantity     DECIMAL(8,2)  NOT NULL,
  line_total   DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_items_order   FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
  CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
