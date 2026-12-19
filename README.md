# IsdaDiretso (ITPFE 1 edition)

Fisherfolk-to-consumer seafood pre-ordering for Mati City, Davao Oriental.
Sellers post the catch they expect to land with a pre-order deadline; customers reserve a quantity before the deadline and choose delivery or pickup.

This repository is the ITPFE 1 – Web Systems and Technologies 2 version of our IsdaDiretso capstone, rebuilt with HTML, CSS and vanilla JavaScript (ES modules) on the front end. It grows one activity at a time; each finished activity is tagged `activity-1` … `activity-6`.

## Run it (Activity 5)

Needs **Node.js 20 or newer**.

```bash
npm install
npm run dev        # starts Express with auto-restart on file changes
```

Open http://localhost:3000 — Express serves the front end from `src/` and the REST API under `/api`.
Test every endpoint with `requests.http` (VS Code *REST Client* extension). Unit and architecture tests: `npm test`.

Listings are kept in server memory in this activity, so they reset when the server restarts (Activity 6 adds MySQL).

## API

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| GET | `/api/categories` | 200 | — |
| GET | `/api/products?search=&categoryId=&page=&limit=` | 200 `{ data, page, limit, total, totalPages }` | — |
| GET | `/api/products/:id` | 200 | 400 bad id, 404 |
| POST | `/api/products` | 201 + `Location` | 400 (with `field`) |
| PUT | `/api/products/:id` | 200 | 400, 404 |
| DELETE | `/api/products/:id` | 204 | 400, 404 |

Errors always look like `{ "error": { "message": "...", "field": "price" } }`.

## Pages

| Page | File |
|---|---|
| Catalog (list) | `src/index.html` |
| Listing details | `src/product.html?id=1` |
| Create / edit listing | `src/product-form.html` (add `?id=1` to edit) |
| Pre-order cart | `src/cart.html` |
| Log in / Register | `src/login.html`, `src/register.html` |

## Folder structure

```
src/
  index.html, product.html, product-form.html, cart.html, login.html, register.html
  css/style.css        responsive, mobile-first styles
  img/                 hero.webp, logo.svg, products/*.webp
  media/               preorder-guide.mp4 + .vtt captions + poster
  fonts/               Fraunces (OFL)
  js/
    (data.js removed: the data now comes from the API)
    controller.js      entry module; connects the model and the views (publisher–subscriber)
    model.js           application state + functions that change it (no DOM)
    logic.js           business rules as pure functions (no DOM), throw ValidationError
    format.js          Intl.NumberFormat (PHP) and Intl.DateTimeFormat helpers
    formRules.js       extra form rules HTML attributes cannot express
    config.js          shared settings
    helpers.js         DOM-free utilities: escapeHTML, toLocalInput, getJSON/sendJSON (fetch)
    views/
      View.js          base class: render, updateFields, renderSpinner, renderError, renderMessage
      ProductListView.js, ResultCountView.js, FilterView.js, ProductDetailView.js,
      PaginationView.js, CartView.js, SummaryView.js, CheckoutView.js, ListingFormView.js,
      AuthFormView.js, NavView.js, MessageView.js
      markup.js        markup shared by several views
      validation.js    inline form prevalidation helper used by the form views
server/
  server.js            starts the HTTP server (PORT, default 3000)
  app.js               Express app: middleware order and routers
  routes/              express.Router per resource (products, categories)
  controllers/         async route handlers
  middleware/          logger, notFound (404), errorHandler
  data/                in-memory store + sample data (Activity 5 only)
  utils/HttpError.js   error with an HTTP status
requests.http          every endpoint, including failure cases
tests/
  logic.test.js        node:test unit tests for logic.js
  architecture.test.js checks the Activity 4 rules (no DOM in logic, views never import the model…)
docs/
  REVIEW.md            Activity 4 review findings, before and after
```

## Team

See `docs/COMMIT_PLAN.md` for who commits what in each activity, and `AI_LOG.md` for our AI usage log.
