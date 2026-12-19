# IsdaDiretso — ITPFE 1 Project Documentation (draft)

> **How to use this draft.** It follows the sections of the *ITPFE 1 Project Documentation Template* in the same order. Technical facts (files, endpoints, tables, code) are filled in from the repository. Text marked **✏️ REWRITE** is a starting draft: the template requires explanations **in your own words**, and code you cannot explain does not count, so each member rewrites the parts for the files they committed. Text marked **📝 TEAM** must be written by you (names, challenges, AI log, signatures). Copy everything into the Word/PDF template, then delete these notes.

---

## Cover page

**DAVAO ORIENTAL STATE UNIVERSITY** · Faculty of Computing, Engineering, and Technology
ITPFE 1 – Web Systems and Technologies 2 · 1st Semester, A.Y. 2026–2027

**IsdaDiretso**
*A web app where Mati City fisherfolk post their expected catch and customers pre-order it for delivery or pickup.*

| Name | Role | GitHub username |
|---|---|---|
| 📝 TEAM (Member 1) | Team lead / repo owner — integration, documentation | |
| 📝 TEAM (Member 2) | Database and data | |
| 📝 TEAM (Member 3) | Business logic, server and security | |
| 📝 TEAM (Member 4) | Customer-facing front end | |
| 📝 TEAM (Member 5) | Seller pages, orders and testing (QA) | |

| Item | Details |
|---|---|
| Section | 📝 TEAM |
| Repository URL | 📝 TEAM |
| Deployed URL (optional) | — |
| Date submitted | 📝 TEAM |
| Instructor | Kaarlo Ruy P. Sasiang |

---

## 1. Project Overview

### 1.1 Problem statement ✏️ REWRITE
Small fisherfolk in Mati City sell their catch at the landing site or through Facebook posts and text messages. Customers do not know what will be available or when, sellers do not know how much they will sell before going out, and orders kept in chat threads get lost or double-counted. IsdaDiretso lets sellers post the catch they expect, with a pre-order deadline, and lets customers reserve a quantity ahead of time, so both sides know the demand before the boat lands.

### 1.2 Target users
| User type | What they need to do in the system |
|---|---|
| Customer | Browse and search listings, check deadlines and limits, pre-order for delivery or pickup, track and cancel their own pre-orders |
| Seller (fisherfolk) | Register with a stall name, post listings of expected catch, edit or delete only their own listings |
| Admin | Edit or delete any listing (for example, to remove a wrong post) |

### 1.3 Objectives
1. Allow sellers to post a seafood listing with price, unit, order limits, expected quantity, availability date and pre-order deadline.
2. Allow customers to search and filter listings and pre-order a valid quantity before the deadline.
3. Compute order totals and delivery fees with the same tested rules in the browser and on the server.
4. Store accounts, listings and orders in MySQL, with hashed passwords and token-based login.
5. Make sure users can only change their own listings and orders.

### 1.4 Scope and limitations
Covers: listings (CRUD), search and pagination, a pre-order cart, placing and cancelling pre-orders, customer/seller/admin accounts.
Does not cover: online payment (customers pay on delivery or pickup), file uploads (sellers pick one of the bundled photos), several availability dates per listing, e-mail/SMS notifications, password reset, a mobile app. Compared with our PHP capstone, rider assignment, reports and the support desk are left out.

### 1.5 Tech stack
| Layer | What we used |
|---|---|
| Front end | HTML, CSS, vanilla JavaScript (ES modules) |
| CSS framework (if any) | None — our own `style.css` (mobile-first, CSS Grid/Flexbox) |
| Server | Node.js, Express 5 (ES modules) |
| Database | MySQL / MariaDB (XAMPP) with `mysql2` |
| Authentication | `bcryptjs` (bcrypt hashing) + `jsonwebtoken` (JWT) |
| Other packages | `dotenv` (reads `.env`); dev tools: Node's built-in test runner (`node --test`), VS Code REST Client |

---

## 2. System Features

| # | Feature | Description | Activity |
|---|---|---|---|
| 1 | Catalog page | Grid of listing cards with photo, category, seller, price | 1 |
| 2 | Listing details | Full information: limits, stock, fulfillment, method, location | 1 |
| 3 | Pre-order guide video | 14-second video with English captions | 1 |
| 4 | Form prevalidation | Inline error messages on the listing, login and register forms | 1 |
| 5 | Search and category filter | Filter the catalog by name or category | 1 (client side), 5 (server side) |
| 6 | Deadline badge | Shows "Order by …" or "Pre-orders closed" | 2 |
| 7 | Live line total | Price × quantity updates while typing; invalid quantities show why | 2 |
| 8 | Pre-order cart | Change quantities, remove items, choose delivery or pickup, see totals | 2 |
| 9 | Peso and date formatting | `Intl.NumberFormat` (PHP) and `Intl.DateTimeFormat` (Asia/Manila) | 2 |
| 10 | Loading spinner and error messages | Shown while data loads or when a request fails | 3 |
| 11 | Pagination | 8 listings per page with Previous / Next | 5 |
| 12 | Create, edit, delete listings | Saved through the REST API | 5 |
| 13 | Register and log in | Customer or seller accounts; passwords hashed with bcrypt; JWT login | 6 |
| 14 | Owner-only editing | Edit/Delete only for the listing's seller (or an admin); server returns 403 otherwise | 6 |
| 15 | Place a pre-order | Saved in MySQL; stock is reserved; server recalculates every price | 6 |
| 16 | My orders | List of the user's orders with items and status; cancel while pending | 6 |
| 17 | User roles (bonus) | Customer, seller and admin, each with different permissions | 6 |
| 18 | Search and pagination (bonus) | `GET /api/products?search=&categoryId=&page=&limit=` | 5 |

---

## 3. Activity 1 — Web Essentials and Modern JavaScript
Syllabus coverage: Weeks 2–3 · Git tag: `activity-1` · Commit link: 📝 TEAM

### 3.1 Requirements checklist
| Requirement | Done | Where in the code (file) |
|---|---|---|
| Semantic HTML5 pages: list, detail, create/edit form, login/register | Yes | `src/index.html`, `src/product.html`, `src/product-form.html`, `src/login.html`, `src/register.html` (`header`, `nav`, `main`, `section`, `article`, `figure`, `footer`, `dl`, `fieldset`) |
| Responsive CSS | Yes | `src/css/style.css` (mobile-first; media queries at 640 px and 900 px; `auto-fill` grid) |
| At least one image and one `<video>` or `<audio>` element, with alt text or captions | Yes | Hero image with `alt` in `src/index.html`; `<video>` with `<track kind="captions">` (`src/media/preorder-guide.vtt`) |
| JavaScript loaded as ES modules (`type="module"`) | Yes | every HTML page: `<script type="module" src="js/app.js">` |
| ES6+ syntax: let/const, arrow functions, template literals, destructuring, import/export | Yes | `src/js/app.js`, `src/js/render.js`, `src/js/data.js` |
| Form prevalidation with inline error messages | Yes | `src/js/validation.js`, `src/js/formRules.js` |

### 3.2 What we built ✏️ REWRITE
We built five static pages with semantic HTML and one shared stylesheet. Every page loads `app.js` as an ES module; `app.js` reads `<body data-page="…">` and runs the set-up for that page. The catalog renders listing cards from sample data in `data.js` using template literals, and filters them as the user types. The forms use `novalidate`, so instead of browser pop-ups our `validation.js` reads each input's `validity` flags and writes a message under the field; `formRules.js` adds rules HTML cannot express, such as "maximum must not be lower than minimum" and "passwords must match".

### 3.3 Media used
| Media file | Type and format | Why this format |
|---|---|---|
| `img/hero.webp` | Image, WebP | Much smaller than JPEG/PNG at the same quality, supported by all current browsers |
| `img/products/*.webp` | Images, WebP | Same reason; 13 product photos |
| `img/logo.svg` | Vector, SVG | Stays sharp at any size and is tiny |
| `media/preorder-guide.mp4` | Video, MP4 (H.264) | Plays in every browser without plugins |
| `media/preorder-guide.vtt` | Captions, WebVTT | The caption format the `<track>` element uses |
| `media/preorder-guide-poster.webp` | Poster image, WebP | Shown before the video loads |

### 3.4 Key code
```js
// src/js/validation.js (Activity 1; moved to src/js/views/validation.js in Activity 3)
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const results = fieldNames().map((name) => [name, validateField(name)]);
  const firstInvalid = results.find(([, ok]) => !ok);

  if (firstInvalid) {
    form.querySelector('.is-invalid, [aria-invalid="true"]')?.focus();
    return;
  }
  onValid(Object.fromEntries(new FormData(form)));
});
```
**Explanation ✏️ REWRITE:** `preventDefault()` stops the browser from sending the form. We validate every field (`validateField` checks the HTML constraints first, then our extra rule for that field, and writes the message under it). `results` is an array of `[name, ok]` pairs; if any is not ok we move the keyboard focus to the first invalid field and stop. Only when every field passes do we turn the form into a plain object with `Object.fromEntries(new FormData(form))` and hand it to `onValid`.

### 3.5 Screenshots
![Activity 1](screenshots/activity-1.jpg)
*Figure 1. The catalog page with the hero image, captioned guide video and listing cards.*

### 3.6 Challenges and solutions 📝 TEAM
| Challenge we met | How we solved it |
|---|---|
| | |

---

## 4. Activity 2 — Client-side Application Logic
Syllabus coverage: Week 4 · Git tag: `activity-2` · Commit link: 📝 TEAM

### 4.1 Requirements checklist
| Requirement | Done | Where in the code (file) |
|---|---|---|
| Business rules written as pure functions in their own module (no DOM code) | Yes | `src/js/logic.js` |
| Functions validate inputs and throw errors for invalid values | Yes | `logic.js` throws `ValidationError(message, field)` |
| UI catches errors with try/catch and shows a message | Yes | `src/js/app.js` (Activity 2); `src/js/controller.js` from Activity 3 |
| Money formatted with `Intl.NumberFormat` (PHP) | Yes | `src/js/format.js` → `formatPeso` |
| Dates formatted with `Intl.DateTimeFormat` | Yes | `src/js/format.js` → `formatDate`, `formatDateTime` |

### 4.2 What we built ✏️ REWRITE
We moved every pre-ordering rule into `logic.js`: checking a quantity against a listing's limits, line totals, the delivery fee (₱50, free from ₱1,500, pickup free), order totals, whether a deadline has passed, and full listing validation. None of these functions touches the page, and the current time is passed in as `now`, so the same input always gives the same result and they can be unit-tested (`tests/logic.test.js`). The pages call them inside `try/catch`: a `ValidationError` is shown next to the right field, anything else is re-thrown so real bugs still appear. We also added the pre-order cart page.

### 4.3 Pure functions
| Function | Inputs | Returns | Throws an error when |
|---|---|---|---|
| `validateQuantity` | quantity, listing `{ minOrderQty, maxOrderQty, quantityAvailable, unit }` | the quantity as a number | not a number, ≤ 0, wrong step (0.5 kg / whole packs), below minimum, above maximum or stock |
| `computeLineTotal` | price, quantity | price × quantity rounded to centavos | price negative, quantity ≤ 0, not numbers |
| `computeDeliveryFee` | fulfillment, subtotal | 0 or 50 | fulfillment is not delivery/pickup; subtotal negative |
| `computeOrderTotals` | items, fulfillment | `{ subtotal, deliveryFee, total, itemCount }` | cart empty; an item does not allow the chosen fulfillment |
| `isPreorderOpen` | deadline, now | true / false | deadline or now is not a valid date |
| `quantityStep` (Activity 4) | unit | 0.5 or 1 | unknown unit |
| `validateListing` | form values or JSON body, now | cleaned listing object | any field invalid (names the field) |
| `validateRegistration` (Activity 6) | form values or JSON body | cleaned account details | bad name, email, phone, role, business name or weak password |
| `validateLogin` (Activity 6) | form values or JSON body | `{ email, password }` | email invalid or password empty |
| `formatOrderNumber` (Activity 6) | id, year | `"ISD-2026-0007"` | id not a positive whole number |

### 4.4 Why client-side validation is not enough ✏️ REWRITE
Anything in the browser can be changed by the user: they can edit our JavaScript in DevTools, turn it off, or skip the page entirely and send requests with a tool such as the REST Client or Postman. So browser checks only make the form friendlier; they protect nothing. The server must repeat every check on every request: validate the body, confirm the user is logged in and owns the record, and recalculate prices and totals from the database instead of trusting numbers sent by the browser. In our project the server imports the same `logic.js`, and `POST /api/orders` receives only product ids and quantities.

### 4.5 Key code
```js
// src/js/logic.js
export const computeDeliveryFee = (fulfillment, subtotal) => {
  if (!FULFILLMENT_TYPES.includes(fulfillment)) {
    throw new ValidationError('Choose delivery or pickup.', 'fulfillment');
  }
  const amount = toNumber(subtotal, 'Subtotal');
  if (amount < 0) throw new ValidationError('Subtotal cannot be negative.');
  if (fulfillment === 'pickup') return 0;
  return amount >= FREE_DELIVERY_MINIMUM ? 0 : DELIVERY_FEE;
};

export const computeOrderTotals = (items, fulfillment) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ValidationError('Your pre-order is empty.');
  }
  assertFulfillmentAllowed(fulfillment, items);
  const subtotal = roundMoney(items.reduce((sum, { price, quantity }) => sum + computeLineTotal(price, quantity), 0));
  const deliveryFee = computeDeliveryFee(fulfillment, subtotal);
  return { subtotal, deliveryFee, total: roundMoney(subtotal + deliveryFee), itemCount: items.length };
};
```
**Explanation ✏️ REWRITE:** `computeDeliveryFee` first rejects anything that is not "delivery" or "pickup", then makes sure the subtotal is a non-negative number. Pickup is always free; delivery is free at or above ₱1,500 and ₱50 below it. `computeOrderTotals` rejects an empty cart, checks every item allows the chosen fulfillment (the lobster is pickup only), adds the line totals with `reduce`, and rounds to centavos so floating-point errors like 0.1 + 0.2 do not show up in prices.

### 4.6 Screenshots
![Activity 2](screenshots/activity-2.jpg)
*Figure 2. The pre-order cart with totals; switching to pickup removes the delivery fee.*

### 4.7 Challenges and solutions 📝 TEAM
| Challenge we met | How we solved it |
|---|---|
| | |

---

## 5. Activity 3 — Web Application Design with MVC
Syllabus coverage: Week 5 · Git tag: `activity-3` · Commit link: 📝 TEAM

### 5.1 Requirements checklist
| Requirement | Done | Where in the code (file) |
|---|---|---|
| `model.js` holds the application state | Yes | `src/js/model.js` (`state`) |
| `controller.js` connects the model and the views | Yes | `src/js/controller.js` |
| Base View class (render, renderError, renderSpinner) extended by every view | Yes | `src/js/views/View.js`; every class in `src/js/views/` `extends View` (checked by `tests/architecture.test.js`) |
| Publisher–subscriber: views expose addHandler… methods; views never call the model | Yes | e.g. `FilterView.addHandlerFilter`, `CartView.addHandlerQuantity`; no view imports `model.js` |
| Targeted DOM updates that keep form input state | Yes | `View.updateFields()`; used by `CartView.updateLine`, `ProductDetailView.updateLineTotal`, `NavView.updateCartCount` |

### 5.2 What we built ✏️ REWRITE
We split the front end into three layers. The model (`model.js`) keeps all state — listings, filters, the cart — and is the only code that loads or saves data. Each view class owns one part of the page and is the only code that touches that part of the DOM. The controller wires them together: at start-up it subscribes its `control…` functions to the views' events, and when an event comes in it asks the model to change the state and tells the views what to show. When the customer types a quantity in the cart we do not re-render the list (which would wipe the input and lose focus); we update only the line total and summary text.

### 5.3 Folder structure
```
src/
  js/
    controller.js
    model.js
    logic.js
    format.js
    formRules.js
    config.js
    helpers.js
    views/
      View.js
      markup.js
      validation.js
      AuthFormView.js
      CartView.js
      CheckoutView.js
      FilterView.js
      ListingFormView.js
      MessageView.js
      NavView.js
      OrderListView.js      (Activity 6)
      PaginationView.js     (Activity 5)
      ProductDetailView.js
      ProductListView.js
      ResultCountView.js
      SummaryView.js
```

### 5.4 Classes and modules
| Class / module | Extends | Responsibility |
|---|---|---|
| View | — | Base class: `render`, `updateFields`, `renderSpinner`, `renderError`, `renderMessage`, `showMessage`, `clear` |
| ProductListView | View | Grid of listing cards |
| ResultCountView | View | "8 of 11 listings" |
| FilterView | View | Search box and category select (never re-rendered) |
| PaginationView | View | Previous / Next buttons |
| ProductDetailView | View | Listing details, quantity box, add to pre-order, edit/delete buttons |
| CartView | View | Cart lines with quantity inputs and Remove buttons |
| SummaryView | View | Subtotal, delivery fee, total |
| CheckoutView | View | Delivery/pickup choice and Place pre-order |
| ListingFormView | View | Create/edit listing form |
| AuthFormView | View | Login and register forms (two instances) |
| NavView | View | Header: cart count, guest/user/seller links, log out |
| OrderListView | View | My orders page |
| MessageView | View | A status box (one instance per message area) |
| model.js | — | State, API calls, cart storage |
| controller.js | — | Subscribes to view events, calls the model, updates views |
| logic.js / format.js | — | Pure business rules / Intl formatting |

### 5.5 Publisher–subscriber flow ✏️ REWRITE
Customer changes a quantity in the cart → `CartView.addHandlerQuantity` (listening for `input` on `#cart-items`) publishes `(productId, value)` → `controlCartQuantity` in the controller → `model.updateCartQuantity(productId, value)` (validates with `validateQuantity`, saves the cart to localStorage) → `cartView.updateLine(productId, { lineTotal })` changes only that line's total → `summaryView.render(model.getCartTotals(fulfillment))` redraws the totals. If the quantity is invalid, the model throws a `ValidationError`, and the controller calls `cartView.updateLine(productId, { error })` instead.

### 5.6 Key code
```js
// src/js/views/View.js
render(data) {
  this._data = data;
  this._parentElement.innerHTML = this._generateMarkup();
}

// Targeted update: changes only the text of elements marked data-field="key",
// so inputs, focus and typed values elsewhere in the view are left alone.
updateFields(fields) {
  Object.entries(fields).forEach(([key, text]) => {
    this._parentElement.querySelectorAll(`[data-field="${key}"]`).forEach((el) => {
      el.textContent = text;
    });
  });
}

// src/js/controller.js
const controlCartQuantity = (productId, quantity) => {
  try {
    const line = model.updateCartQuantity(productId, quantity);
    cartView.updateLine(productId, { lineTotal: formatPeso(line.lineTotal) });
    renderCartTotals();
  } catch (error) {
    expectValidation(error);
    cartView.updateLine(productId, { error: error.message });
  }
};
```
**Explanation ✏️ REWRITE:** `render` stores the data and replaces the view's whole content with the markup the child class builds in `_generateMarkup`. `updateFields` is the targeted alternative: given `{ key: text }` it finds only the elements marked `data-field="key"` and changes their text, so nothing else is re-created. The controller function shows the pattern: it asks the model to change the state, then tells the view which small parts to update; a `ValidationError` becomes a message on that line, and any other error is re-thrown.

### 5.7 Screenshots
![Activity 3](screenshots/activity-3.jpg)
*Figure 3. Listing details rendered by ProductDetailView; the line total updates while typing without losing focus.*

### 5.8 Challenges and solutions 📝 TEAM
| Challenge we met | How we solved it |
|---|---|
| | |

---

## 6. Activity 4 — Consolidation and Review
Syllabus coverage: Week 6 · Git tag: `activity-4` · Commit link: 📝 TEAM

### 6.1 Requirements checklist
| Requirement | Done | Where in the code (file) |
|---|---|---|
| No DOM code in the logic module | Yes | `src/js/logic.js`, `src/js/format.js` (checked by `tests/architecture.test.js`) |
| No model calls inside views | Yes | `src/js/views/*` (checked by `tests/architecture.test.js`) |
| No stray global variables | Yes | all files are ES modules; no `var`, no `window.x =` (checked by the test) |
| One responsibility per module; consistent naming | Yes | fixes 1–4 in `docs/REVIEW.md` |
| Problems found are fixed and recorded below | Yes | `docs/REVIEW.md` |

### 6.2 What we built ✏️ REWRITE
We reviewed the Activity 3 code instead of adding features. We searched for DOM code in the logic modules, model imports in the views and global variables, and read every module asking whether it had one job and whether any rule was written twice. We found five problems and fixed each in its own commit (table below), then wrote `tests/architecture.test.js` so `npm test` repeats the searches automatically.

### 6.3 Review findings (before and after)
| Principle checked | Problem found | Fix applied | Commit |
|---|---|---|---|
| One responsibility / correctness | `addToCart` re-appended an edited item, moving it to the bottom of the cart; `updateCartQuantity` crashed on a missing listing; duplicated category loading | Update in place with `map`; clear error; `ensureCategories()` | 📝 link |
| Business rules belong in `logic.js` | The 0.5 kg / whole-unit step rule was copied into two views | `quantityStep(unit)` in `logic.js`; views read `product.quantityStep` | 📝 link |
| No duplicated code | Three views had identical `showMessage` methods | One `showMessage()` in the base `View` | 📝 link |
| One source of truth | `formRules.js` repeated the listing rules from `validateListing` | Form checks now call `validateListing` | 📝 link |
| Keep the rules checked | Checks were manual | `tests/architecture.test.js` | 📝 link |

### 6.4 Key code
```js
// src/js/formRules.js (after the review)
const ruleFor = (validate, field) => (data) => {
  try {
    validate(Object.fromEntries(data), new Date());
    return '';
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    return error.field === field ? error.message : '';
  }
};

const checksFor = (validate, fields) =>
  Object.fromEntries(fields.map((field) => [field, ruleFor(validate, field)]));

export const listingChecks = checksFor(validateListing,
  ['maxOrderQty', 'quantityAvailable', 'availableDate', 'preorderDeadline', 'fulfillment']);
```
**Explanation ✏️ REWRITE:** Before the review the form had its own copy of the listing rules. Now `ruleFor` builds a check for one field: it runs the real business rule on the whole form, returns `''` if it passes, and returns the error message only if the error is about that field. `checksFor` builds one such check per field name. Changing a rule in `logic.js` now changes the form, the model and the server at once. (This version is from Activity 6, where registration reuses the same helper.)

### 6.5 Screenshots
![Activity 4](screenshots/activity-4.jpg)
*Figure 4. `npm test` on the Activity 4 code: unit tests and architecture checks passing.*

### 6.6 Challenges and solutions 📝 TEAM
| Challenge we met | How we solved it |
|---|---|
| | |

---

## 7. Activity 5 — Node.js and Express
Syllabus coverage: Weeks 7–8 · Git tag: `activity-5` · Commit link: 📝 TEAM

### 7.1 Requirements checklist
| Requirement | Done | Where in the code (file) |
|---|---|---|
| Express server (ES modules) serves the front end with `express.static` | Yes | `server/app.js`, `server/server.js` |
| REST API under `/api`, routes grouped with `express.Router` | Yes | `server/routes/*.routes.js` |
| Full CRUD on the main resource with correct verbs and status codes | Yes | `server/controllers/products.controller.js` (200, 201, 204, 400, 404) |
| Middleware: `express.json()`, request logger, 404 handler, error-handling middleware | Yes | `server/app.js`, `server/middleware/logger.js`, `notFound.js`, `errorHandler.js` |
| Async route handlers with async/await | Yes | every controller function is `async` |
| Front-end model loads and saves data with fetch | Yes | `src/js/model.js`, `src/js/helpers.js` (`getJSON`, `sendJSON`) |
| `requests.http` tests every endpoint, including failure cases | Yes | `requests.http` |

### 7.2 What we built ✏️ REWRITE
We added an Express server that serves the `src/` folder and a REST API for listings. Requests pass through a logger and `express.json()`, then a router per resource; each route handler is an `async` function that validates the input with the same `logic.js` used by the browser and returns the right status code. In Express 5 an error thrown inside an async handler is passed to our error-handling middleware automatically, which turns it into a JSON error. The data lived in an in-memory store with async functions shaped like database calls, so Activity 6 could swap it for MySQL. On the front end, `model.js` now uses `fetch`, and the catalog searches and pages on the server.

### 7.3 API endpoints
| Method | Endpoint | Auth? | Request body | Success | Errors |
|---|---|---|---|---|---|
| GET | `/api/products?search=&categoryId=&page=&limit=` | No | — | 200 | — |
| GET | `/api/products/:id` | No | — | 200 | 400, 404 |
| POST | `/api/products` | Yes (seller/admin, Activity 6) | listing JSON | 201 | 400, 401, 403 |
| PUT | `/api/products/:id` | Yes (owner/admin, Activity 6) | listing JSON | 200 | 400, 401, 403, 404 |
| DELETE | `/api/products/:id` | Yes (owner/admin, Activity 6) | — | 204 | 401, 403, 404 |
| GET | `/api/categories` | No | — | 200 | — |

### 7.4 Middleware order ✏️ REWRITE
1. `logger` — records method, URL, status and time for every request; it is first so even failed requests are logged.
2. `express.json()` — parses JSON bodies into `req.body`; must run before the routes that read `req.body`.
3. `express.static('src')` — serves HTML/CSS/JS; files are found before the API routes run.
4. `/api/products`, `/api/categories` (and `/api/auth`, `/api/orders` in Activity 6) routers.
5. `notFound` — only reached when nothing above answered, so it must come after every route.
6. `errorHandler` — four parameters `(err, req, res, next)`; last, so it catches errors from everything above.

### 7.5 Key code
```js
// server/app.js
const app = express();
const frontEndFolder = fileURLToPath(new URL('../src', import.meta.url));

app.use(logger);
app.use(express.json({ limit: '100kb' }));
app.use(express.static(frontEndFolder));

app.use('/api/products', productsRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/auth', authRouter);
app.use('/api/orders', ordersRouter);

app.use(notFound);
app.use(errorHandler);
```
**Explanation ✏️ REWRITE:** `fileURLToPath(new URL('../src', import.meta.url))` finds the `src` folder relative to this file, because ES modules have no `__dirname`. Each `app.use` adds a middleware in order (see 7.4). The routers are mounted under `/api/...`, so inside `products.routes.js` the path `/` means `/api/products`.

### 7.6 Screenshots
![Activity 5](screenshots/activity-5.jpg)
*Figure 5. The catalog loaded from the API, with pagination.*

### 7.7 Challenges and solutions 📝 TEAM
| Challenge we met | How we solved it |
|---|---|
| | |

---

## 8. Activity 6 — Database and Basic Auth
Syllabus coverage: Self-directed · Git tag: `activity-6` · Commit link: 📝 TEAM

### 8.1 Requirements checklist
| Requirement | Done | Where in the code (file) |
|---|---|---|
| Data stored in a real database and survives a server restart | Yes | MySQL; `server/db/pool.js`, `server/models/*.model.js` |
| At least two related entities (users + main resource) | Yes | `users` 1—many `products`, `users` 1—many `orders`, `orders` 1—many `order_items` (`server/db/schema.sql`) |
| Seed script fills the database with sample data | Yes | `server/db/seed.js` (`npm run seed`) |
| Register and login; passwords hashed with bcrypt | Yes | `server/controllers/auth.controller.js` (`bcrypt.hash`, `bcrypt.compare`) |
| Create, update and delete protected with JWT or session | Yes | `server/middleware/auth.js` (`requireAuth`), `server/routes/products.routes.js` |
| Users can only edit or delete their own records (403 otherwise) | Yes | `findOwnedProduct` in `products.controller.js`; `cancelOrder` in `orders.controller.js` |
| Database URL and secrets in `.env`; `.env.example` committed | Yes | `.env.example`, `server/config/env.js`; `.env` is in `.gitignore` |

### 8.2 What we built ✏️ REWRITE
We replaced the in-memory store with MySQL. `npm run seed` creates the database and tables from `schema.sql` and inserts demo users, categories, listings and an order. Users register and log in through `/api/auth`; passwords are stored only as bcrypt hashes, and a successful login returns a JWT that the browser keeps in localStorage and sends in the `Authorization` header. Creating a listing needs a seller account; editing and deleting check that the listing belongs to the logged-in user. We also added pre-orders: the server looks up real prices, reserves stock inside a transaction, and lets customers see and cancel their own orders.

### 8.3 Database choice ✏️ REWRITE
We chose MySQL (MariaDB in XAMPP) because our capstone already uses it, it is installed in the lab, and we can inspect the data in phpMyAdmin. We used the `mysql2` package with a connection pool and `?` placeholders. 📝 TEAM: where did you learn it (mysql2 docs, tutorials, AI — list them in References)?

### 8.4 Data model
| Entity | Field | Type | Rules (required, unique, default, reference) |
|---|---|---|---|
| users | id | INT | primary key, auto increment |
| users | email | VARCHAR(190) | required, unique |
| users | password_hash | CHAR(60) | required (bcrypt hash) |
| users | full_name | VARCHAR(150) | required |
| users | role | ENUM | customer / seller / admin, default customer |
| users | business_name | VARCHAR(150) | sellers only |
| categories | name | VARCHAR(100) | required, unique |
| products | seller_id | INT | required, reference to users (owner) |
| products | category_id | INT | required, reference to categories |
| products | name, price, unit | VARCHAR / DECIMAL / ENUM | required; price > 0 |
| products | min/max_order_qty, quantity_available | DECIMAL | required; stock ≥ 0 |
| products | available_date, preorder_deadline | DATE / DATETIME | required |
| orders | customer_id | INT | required, reference to users |
| orders | order_number | VARCHAR(20) | unique (ISD-YYYY-####) |
| orders | status | ENUM | pending / confirmed / completed / cancelled, default pending |
| order_items | order_id | INT | required, reference to orders (cascade delete) |
| order_items | product_id | INT | reference to products (set null if the listing is deleted) |

Relationship: one user (seller) has many listings, and each listing belongs to one user; one user (customer) has many orders; each order has many order items.

### 8.5 Authentication and authorization flow ✏️ REWRITE
1. The user submits the login form. The browser checks the fields (`validateLogin`) and sends `POST /api/auth/login` with email and password.
2. The server finds the user by email and compares the password with the stored hash using `bcrypt.compare`. If either fails it answers 401 with the same message, so nobody can learn which emails exist.
3. On success it signs a JWT containing the user id (`sub`) and role with `JWT_SECRET`, valid for `JWT_EXPIRES_IN`, and returns it with the user.
4. The front-end model saves `{ token, user }` in localStorage, and `api()` adds `Authorization: Bearer <token>` to every request.
5. On a protected route, `requireAuth` verifies the signature and expiry with `jwt.verify`, loads the user, and puts it in `req.user`; an invalid or missing token gives 401. `requireRole('seller', 'admin')` gives 403 to customers who try to create listings.

How the server stops user A from editing user B's record: `findOwnedProduct` loads the listing from the database and compares `product.sellerId` with `req.user.id` (taken from the verified token, not from the request body). If they differ and the user is not an admin, it throws `HttpError(403)`. Orders work the same way with `order.customerId`. Hiding the Edit button in the browser is only for convenience; the 403 comes from the server.

### 8.6 Key code
```js
// server/middleware/auth.js
export const requireAuth = async (req, res, next) => {
  const [scheme, token] = (req.get('Authorization') ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please log in first.');

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again.');
  }

  const user = await findById(payload.sub);
  if (!user) throw new HttpError(401, 'This account no longer exists.');
  req.user = user;
  next();
};

// server/controllers/products.controller.js
const findOwnedProduct = async (req) => {
  const product = await products.findProduct(parseId(req.params.id, 'Listing'));
  if (!product) throw new HttpError(404, 'Listing not found.');
  if (product.sellerId !== req.user.id && req.user.role !== 'admin') {
    throw new HttpError(403, 'You can only change your own listings.');
  }
  return product;
};
```
**Explanation ✏️ REWRITE:** `requireAuth` splits the header into "Bearer" and the token; without both it is 401. `jwt.verify` throws if the token was changed or has expired, which we turn into a 401. We then load the user from the database (the account may have been deleted) and attach it to `req` for the next handler. `findOwnedProduct` gives 404 when the listing does not exist and 403 when it belongs to someone else.

### 8.7 Screenshots
![Activity 6](screenshots/activity-6.jpg)
*Figure 6. "My orders" for the demo customer Maria (seeded pending pre-order).*

### 8.8 Challenges and solutions 📝 TEAM
| Challenge we met | How we solved it |
|---|---|
| | |

---

## 9. Setup and Installation
```bash
git clone <repository URL>
cd isdadiretso-itpfe
npm install
cp .env.example .env      # Windows PowerShell: copy .env.example .env  — then fill in the values
npm run seed
npm run dev
```
Start MySQL first (XAMPP Control Panel → MySQL → Start).

### 9.1 Environment variables
| Variable | Purpose | Example value (not the real one) |
|---|---|---|
| PORT | Port the server listens on | 3000 |
| DATABASE_URL | MySQL connection string | mysql://root:@127.0.0.1:3306/isdadiretso_itpfe |
| JWT_SECRET | Secret that signs login tokens | change-me |
| JWT_EXPIRES_IN | How long a login lasts | 2h |

### 9.2 Sample accounts from the seed
| Email / username | Password | Notes |
|---|---|---|
| ruben@isdadiretso.test | Password123! | Seller, owns listings 1–5 |
| nena@isdadiretso.test | Password123! | Seller, owns listings 6–11 |
| maria@isdadiretso.test | Password123! | Customer with one pending order |
| jose@isdadiretso.test | Password123! | Customer |
| admin@isdadiretso.test | Password123! | Admin |

---

## 10. AI Usage Summary 📝 TEAM
AI tools used: Claude (📝 add any others you used)

Summarize your most important entries from `AI_LOG.md` (at least 8), including whether you kept, changed or rejected each answer and why.

| # | Activity | What we asked | What the AI gave | Kept / Changed / Rejected | Why |
|---|---|---|---|---|---|
| 1–8 | | | | | |

### 10.1 What the AI got wrong 📝 TEAM
Give at least one real example from your own testing, and how you found out.

---

## 11. Team Contributions
Matches `docs/COMMIT_PLAN.md`. 📝 TEAM: replace "Member N" with names and adjust to what each person really did.

| Member | Activities and files worked on | Contribution summary |
|---|---|---|
| Member 1 (lead) | A1 setup, `app.js`; A2 `app.js`; A3 `controller.js`; A4 architecture tests, `REVIEW.md`; A5 server routes/controllers; A6 products/categories API, front-end model/controller, docs | Integration, controllers, documentation |
| Member 2 | A1 sample data and photos; A2 `format.js`; A3 `model.js`; A4 model fixes; A5 in-memory store; A6 schema, seed, pool, product/category models | Data and database |
| Member 3 | A1 prevalidation; A2 `logic.js` + tests; A3 base `View`; A4 `quantityStep`; A5 Express core + fetch helpers; A6 auth (bcrypt, JWT) | Business rules, server, security |
| Member 4 | A1 catalog/detail pages, CSS, media; A2 cart page; A3 catalog/cart views; A4 shared `showMessage`; A5 pagination and views; A6 nav, owner-only buttons, styles | Customer-facing front end |
| Member 5 | A1 form pages; A2 navigation updates; A3 form views; A4 form rules review; A5 `requests.http`; A6 orders API and My orders page | Seller pages, orders, testing |

---

## 12. References (APA) — 📝 TEAM: keep the ones you actually used and add your own
1. OpenJS Foundation. (n.d.). *Express — Node.js web application framework*. https://expressjs.com/
2. OpenJS Foundation. (n.d.). *Node.js documentation*. https://nodejs.org/docs/latest/api/
3. Mozilla. (n.d.). *MDN Web Docs: JavaScript modules*. https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules
4. Mozilla. (n.d.). *MDN Web Docs: Client-side form validation*. https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation
5. Mozilla. (n.d.). *MDN Web Docs: Intl.NumberFormat*. https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
6. Mozilla. (n.d.). *MDN Web Docs: Using the Fetch API*. https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch
7. sidorares. (n.d.). *Node MySQL 2 documentation*. https://sidorares.github.io/node-mysql2/docs
8. Auth0. (n.d.). *jsonwebtoken* [Computer software]. https://github.com/auth0/node-jsonwebtoken
9. Anthropic. (2026). *Claude* [Large language model]. https://claude.ai

---

## 13. Certification 📝 TEAM
We certify that this project is our team's own work, that every member can explain the code we submitted, and that all AI assistance is recorded in our AI log.

| Member name | Signature | Date |
|---|---|---|
| | | |
