# IsdaDiretso (ITPFE 1 edition)

Fisherfolk-to-consumer seafood pre-ordering for Mati City, Davao Oriental.
Sellers post the catch they expect to land with a pre-order deadline; customers reserve a quantity before the deadline and choose delivery or pickup.

This repository is the ITPFE 1 – Web Systems and Technologies 2 version of our IsdaDiretso capstone, rebuilt with HTML, CSS and vanilla JavaScript (ES modules, MVC) on the front end and Node.js + Express + MySQL on the server. It grew one activity at a time; each finished activity is tagged `activity-1` … `activity-6`.

## Setup on a fresh computer

Needs **Node.js 20 or newer** and **MySQL / MariaDB** (the one in XAMPP is fine: start *MySQL* in the XAMPP Control Panel).

```bash
git clone <repository URL>
cd isdadiretso-itpfe
npm install
cp .env.example .env      # Windows PowerShell: copy .env.example .env   — then fill in the values
npm run seed              # creates the database "isdadiretso_itpfe", the tables and demo data
npm run dev               # http://localhost:3000
```

`npm run seed` deletes and rebuilds the tables, so run it again any time you want a clean demo.
It uses its own database (`isdadiretso_itpfe`), so the PHP capstone database `isdadiretso` is not touched.

### Environment variables (`.env`)

| Variable | Purpose | Example (not the real one) |
|---|---|---|
| `PORT` | Port the server listens on | `3000` |
| `DATABASE_URL` | MySQL connection `mysql://USER:PASSWORD@HOST:PORT/DATABASE` | `mysql://root:@127.0.0.1:3306/isdadiretso_itpfe` |
| `JWT_SECRET` | Secret that signs login tokens | `change-me` (use a long random string) |
| `JWT_EXPIRES_IN` | How long a login lasts | `2h` |

### Demo accounts (password for all: `Password123!`)

| Email | Role | Notes |
|---|---|---|
| ruben@isdadiretso.test | seller | Dahican Fresh Catch, owns listings 1–5 |
| nena@isdadiretso.test | seller | Matiao Fisherfolk Stall, owns listings 6–11 |
| maria@isdadiretso.test | customer | has one pending pre-order |
| jose@isdadiretso.test | customer | |
| admin@isdadiretso.test | admin | can edit or delete any listing |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the server and restart it when a file changes |
| `npm start` | Start the server |
| `npm run seed` | Rebuild the database with demo data |
| `npm test` | Unit tests for the business rules + architecture checks |

Test every API endpoint, including the failure cases, with `requests.http` (VS Code *REST Client* extension). Run `npm run seed` first and send the requests in order.

## API

Errors always look like `{ "error": { "message": "...", "field": "price" } }`.

| Method | Endpoint | Auth | Success | Errors |
|---|---|---|---|---|
| POST | `/api/auth/register` | — | 201 `{ user, token }` | 400, 409 email taken |
| POST | `/api/auth/login` | — | 200 `{ user, token }` | 400, 401 |
| GET | `/api/auth/me` | token | 200 `{ user }` | 401 |
| GET | `/api/categories` | — | 200 | — |
| GET | `/api/products?search=&categoryId=&page=&limit=` | — | 200 `{ data, page, limit, total, totalPages }` | — |
| GET | `/api/products/:id` | — | 200 | 400, 404 |
| POST | `/api/products` | seller/admin | 201 + `Location` | 400, 401, 403 |
| PUT | `/api/products/:id` | owner/admin | 200 | 400, 401, 403, 404 |
| DELETE | `/api/products/:id` | owner/admin | 204 | 401, 403, 404 |
| POST | `/api/orders` | token | 201 | 400, 401, 409 sold out |
| GET | `/api/orders/mine` | token | 200 | 401 |
| PATCH | `/api/orders/:id/cancel` | order owner | 200 | 401, 403, 404, 409 |

## Pages

| Page | File |
|---|---|
| Catalog (list, search, pagination) | `src/index.html` |
| Listing details | `src/product.html?id=1` |
| Create / edit listing (sellers) | `src/product-form.html` (add `?id=1` to edit) |
| Pre-order cart and checkout | `src/cart.html` |
| My orders | `src/orders.html` |
| Log in / Register | `src/login.html`, `src/register.html` |

## Folder structure

```
src/                     front end (served by express.static)
  *.html                 index, product, product-form, cart, orders, login, register
  css/style.css          responsive, mobile-first styles
  img/, media/, fonts/   hero.webp, product photos, guide video + captions, Fraunces font
  js/
    controller.js        entry module; connects the model and the views (publisher–subscriber)
    model.js             application state; talks to the API with fetch (no DOM)
    logic.js             business rules as pure functions (shared with the server)
    format.js            Intl.NumberFormat (PHP) and Intl.DateTimeFormat helpers
    formRules.js         form checks that reuse the rules in logic.js
    config.js            shared settings
    helpers.js           escapeHTML, toLocalInput, getJSON/sendJSON
    views/               View.js base class + one class per part of the page
server/
  server.js              loads .env, checks the database, starts listening
  app.js                 Express app: middleware order and routers
  config/env.js          reads and checks .env
  db/                    pool.js (mysql2), schema.sql, seed.js
  models/                SQL for users, categories, products, orders
  controllers/           async route handlers
  routes/                express.Router per resource
  middleware/            logger, auth (JWT), notFound, errorHandler
  utils/                 HttpError, URL parameter helpers
tests/                   logic.test.js, architecture.test.js
docs/                    REVIEW.md (Activity 4), PROJECT_DOCUMENTATION.md, COMMIT_PLAN.md
requests.http            every endpoint, including failure cases
AI_LOG.md                our AI usage log
```

## Scope and limitations

- Payments are not handled online: customers pay the seller on delivery or pickup.
- One availability date per listing (the PHP capstone allowed several).
- Sellers pick a photo from the bundled set; there is no file upload.
- No password reset, e-mail or SMS notifications, and no mobile app.
