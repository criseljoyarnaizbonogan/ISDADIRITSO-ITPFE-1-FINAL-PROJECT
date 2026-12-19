# Commit plan — who commits what, activity by activity

This plan splits the finished project into **one commit per piece of work**, so that every member has their own commits in every activity and each activity ends with a tag (`activity-1` … `activity-6`), as the grading sheet asks ("commits from every member; activity tags present").

> Replace "Member 1–5" with your names. If your team splits the work differently, change who runs each step — but every member should still commit in every activity, and **everyone must be able to explain the files they committed** (the instructor can ask).

## Roles

| Member | Role |
|---|---|
| Member 1 | Team lead — integration, controllers, documentation |
| Member 2 | Data and database |
| Member 3 | Business rules, server core and security |
| Member 4 | Customer-facing front end |
| Member 5 | Seller pages, orders and testing (QA) |

## How to do your step

The `isdadiretso-itpfe-kit` folder (not part of the repository) holds a copy of the project at every stage (`snapshots/`) and a small script that copies one step's files into your clone.

**Once (team lead):** create an empty GitHub repository (no README), add the four other members as collaborators, and share the kit folder with them.

**Once (everyone):**

```bash
git clone https://github.com/<team>/<repo>.git isdadiretso-itpfe
# put the kit folder NEXT TO the clone:
#   some-folder/
#     isdadiretso-itpfe/          <- your clone
#     isdadiretso-itpfe-kit/      <- the kit
git config user.name  "Your Name"
git config user.email "the email on your GitHub account"   # so GitHub credits the commit to you
```

**Each time it is your turn** (run inside your clone):

```bash
git pull                                             # get your teammates' commits first
node ../isdadiretso-itpfe-kit/stage.mjs next         # which step is next, and whose
node ../isdadiretso-itpfe-kit/stage.mjs 1.2          # copy the files of step 1.2
git status                                           # review what changed; open the files, read them
git add -A
git commit -m "A1.2: <message from the table below>"
git push
```

Shortcut: `node ../isdadiretso-itpfe-kit/stage.mjs 1.2 --commit` copies and commits with the planned message in one go (then `git push`). `stage.mjs list` shows every step with a tick for the ones already committed.

The script refuses to run if an earlier step is missing (do `git pull`) or if you have uncommitted changes. Steps must be done **in order**, because later files depend on earlier ones. In the middle of an activity the app may not work yet — that is expected; it works again at each tag.

**After the last step of each activity (team lead):**

```bash
git pull
git tag activity-N
git push origin activity-N
```
Then copy the tag's commit link into the documentation ("Commit link" under each activity).

**Without the script:** open `snapshots/<snapshot>/` in the kit, copy the files listed for your step into the same paths in your clone (and delete the files listed under "delete"), then commit with the message shown.

## Before you start Activity 5 and Activity 6

- Activity 5 needs **Node.js 20+**: after step 5.1, everyone runs `npm install`.
- Activity 6 needs **MySQL** (XAMPP → MySQL → Start): after step 6.1, everyone runs `npm install`, copies `.env.example` to `.env`, and runs `npm run seed`. Never commit `.env`.

## Activity 1 — Web Essentials and Modern JavaScript  (tag `activity-1`)

| Step | Member | Commit message | Files | Notes |
|---|---|---|---|---|
| 1.1 | Member 1 | `A1.1: Project setup: README, .gitignore, AI log, logo and font` | `.gitignore`<br>`README.md`<br>`AI_LOG.md`<br>`src/fonts/`<br>`src/img/logo.svg`<br>`src/img/favicon.png` | Creates the repository skeleton everyone builds on. |
| 1.2 | Member 4 | `A1.2: Catalog and detail pages, responsive CSS, hero image and captioned guide video` | `src/index.html`<br>`src/product.html`<br>`src/css/style.css`<br>`src/img/hero.webp`<br>`src/media/`<br>`src/js/render.js` | Semantic HTML5, mobile-first CSS, <img> with alt, <video> with a captions track, template-literal rendering. |
| 1.3 | Member 5 | `A1.3: Listing form, login and register pages` | `src/product-form.html`<br>`src/login.html`<br>`src/register.html` | Create/edit form and auth pages with HTML constraint attributes and aria-describedby error slots. |
| 1.4 | Member 2 | `A1.4: Sample listings, categories and product photos` | `src/js/data.js`<br>`src/img/products/` | Fictional seed data from the capstone, exported as ES modules. |
| 1.5 | Member 3 | `A1.5: Inline form prevalidation and extra form rules` | `src/js/validation.js`<br>`src/js/formRules.js` | Constraint Validation API + custom rules, messages shown under each field. |
| 1.6 | Member 1 | `A1.6: Entry module that sets up each page` | `src/js/app.js` | Imports the other modules and runs the set-up for <body data-page>. Tag activity-1 after this commit. |

## Activity 2 — Client-side Application Logic  (tag `activity-2`)

| Step | Member | Commit message | Files | Notes |
|---|---|---|---|---|
| 2.1 | Member 3 | `A2.1: Business rules as pure functions with unit tests` | `src/js/logic.js`<br>`tests/logic.test.js`<br>`package.json` | validateQuantity, computeLineTotal, computeDeliveryFee, computeOrderTotals, isPreorderOpen, validateListing; they throw ValidationError. |
| 2.2 | Member 2 | `A2.2: Peso and date formatting with Intl` | `src/js/format.js`<br>`src/js/data.js` | Intl.NumberFormat (PHP) and Intl.DateTimeFormat (Asia/Manila); data.js drops the units list now in logic.js. |
| 2.3 | Member 4 | `A2.3: Pre-order cart page and cart storage` | `src/cart.html`<br>`src/js/cart.js`<br>`src/js/render.js`<br>`src/css/style.css` | Cart lines, totals, deadline badges, order panel markup. |
| 2.4 | Member 5 | `A2.4: Cart link in the navigation of every page` | `src/index.html`<br>`src/product.html`<br>`src/product-form.html`<br>`src/login.html`<br>`src/register.html` | Adds "Pre-order cart" with a count badge to the header. |
| 2.5 | Member 1 | `A2.5: Wire the rules into the pages with try/catch` | `src/js/app.js`<br>`README.md`<br>`AI_LOG.md` | Catches ValidationError and shows it next to the field. Tag activity-2 after this commit. |

## Activity 3 — Web Application Design with MVC  (tag `activity-3`)

| Step | Member | Commit message | Files | Notes |
|---|---|---|---|---|
| 3.1 | Member 2 | `A3.1: Model: application state, cart storage, shared config and helpers` | `src/js/model.js`<br>`src/js/config.js`<br>`src/js/helpers.js` | All state lives in model.js; no DOM code. |
| 3.2 | Member 3 | `A3.2: Base View class and shared view helpers` | `src/js/views/View.js`<br>`src/js/views/markup.js`<br>`src/js/views/MessageView.js`<br>`src/js/views/NavView.js`<br>`src/js/views/validation.js`<br>**delete:** `src/js/validation.js` | render, updateFields (targeted updates), renderSpinner, renderError, renderMessage. validation.js moves into views/. |
| 3.3 | Member 4 | `A3.3: Catalog, detail and cart views` | `src/js/views/ProductListView.js`<br>`src/js/views/ResultCountView.js`<br>`src/js/views/FilterView.js`<br>`src/js/views/ProductDetailView.js`<br>`src/js/views/CartView.js`<br>`src/js/views/SummaryView.js`<br>`src/js/views/CheckoutView.js`<br>`src/css/style.css` | Each view extends View and exposes addHandler… methods (publisher). |
| 3.4 | Member 5 | `A3.4: Listing form and login/register views` | `src/js/views/ListingFormView.js`<br>`src/js/views/AuthFormView.js`<br>`src/product-form.html`<br>`src/login.html`<br>`src/register.html` | Form views wrap prevalidation; pages get section ids the views attach to. |
| 3.5 | Member 1 | `A3.5: Controller connects model and views; remove the old app.js` | `src/js/controller.js`<br>`src/index.html`<br>`src/product.html`<br>`src/cart.html`<br>`README.md`<br>`AI_LOG.md`<br>**delete:** `src/js/app.js`<br>`src/js/render.js`<br>`src/js/cart.js` | Subscribes control… functions to view events. Tag activity-3 after this commit. |

## Activity 4 — Consolidation and Review  (tag `activity-4`)

| Step | Member | Commit message | Files | Notes |
|---|---|---|---|---|
| 4.1 | Member 2 | `A4.1: Review fix: keep cart order, guard missing listing, one category loader` | `src/js/model.js` | Finding 1 in docs/REVIEW.md. (snapshot `a4-1`) |
| 4.2 | Member 3 | `A4.2: Review fix: one quantityStep rule in logic.js instead of copies in two views` | `src/js/logic.js`<br>`src/js/model.js`<br>`src/js/views/CartView.js`<br>`src/js/views/ProductDetailView.js`<br>`tests/logic.test.js` | Finding 2. (snapshot `a4-2`) |
| 4.3 | Member 4 | `A4.3: Review fix: one showMessage() in the base View instead of three copies` | `src/js/views/View.js`<br>`src/js/views/AuthFormView.js`<br>`src/js/views/ListingFormView.js`<br>`src/js/views/ProductDetailView.js`<br>`src/js/controller.js`<br>`src/product-form.html`<br>`src/login.html`<br>`src/register.html` | Finding 3. (snapshot `a4-3`) |
| 4.4 | Member 5 | `A4.4: Review fix: form rules reuse validateListing instead of repeating it` | `src/js/formRules.js`<br>`src/js/logic.js` | Finding 4. (snapshot `a4-4`) |
| 4.5 | Member 1 | `A4.5: Automated architecture checks and the review report` | `tests/architecture.test.js`<br>`package.json`<br>`docs/REVIEW.md`<br>`README.md`<br>`AI_LOG.md` | Finding 5. Paste each review commit link into docs/REVIEW.md, then tag activity-4. |

## Activity 5 — Node.js and Express  (tag `activity-5`)

| Step | Member | Commit message | Files | Notes |
|---|---|---|---|---|
| 5.1 | Member 3 | `A5.1: Express server core: app, middleware, error class, Express dependency` | `server/app.js`<br>`server/server.js`<br>`server/middleware/logger.js`<br>`server/middleware/notFound.js`<br>`server/middleware/errorHandler.js`<br>`server/utils/HttpError.js`<br>`package.json`<br>`package-lock.json` | express.json, logger, express.static, 404 and error-handling middleware. Run npm install after pulling. |
| 5.2 | Member 2 | `A5.2: In-memory data store with async functions` | `server/data/sampleData.js`<br>`server/data/store.js` | Same function shapes a database would have (swapped for MySQL in Activity 6). |
| 5.3 | Member 1 | `A5.3: Products and categories routers and async route handlers` | `server/routes/products.routes.js`<br>`server/routes/categories.routes.js`<br>`server/controllers/products.controller.js`<br>`server/controllers/categories.controller.js` | Full CRUD with 200/201/204/400/404. |
| 5.4 | Member 5 | `A5.4: requests.http: every endpoint including failure cases` | `requests.http` | Run with the VS Code REST Client extension. |
| 5.5 | Member 3 | `A5.5: Front-end model uses fetch instead of sample data` | `src/js/model.js`<br>`src/js/helpers.js`<br>`src/js/config.js`<br>**delete:** `src/js/data.js` | getJSON/sendJSON with timeout and ApiError. |
| 5.6 | Member 4 | `A5.6: Pagination, debounced search, delete button` | `src/js/views/PaginationView.js`<br>`src/js/views/FilterView.js`<br>`src/js/views/ProductDetailView.js`<br>`src/js/controller.js`<br>`src/index.html`<br>`src/css/style.css` | Server-side search and paging in the catalog. |
| 5.7 | Member 1 | `A5.7: README and AI log for Activity 5` | `README.md`<br>`AI_LOG.md` | Tag activity-5 after this commit. |

## Activity 6 — Database and Basic Auth  (tag `activity-6`)

| Step | Member | Commit message | Files | Notes |
|---|---|---|---|---|
| 6.1 | Member 2 | `A6.1: MySQL: schema, seed script, connection pool, .env loading` | `server/db/schema.sql`<br>`server/db/seed.js`<br>`server/db/pool.js`<br>`server/config/env.js`<br>`.env.example`<br>`package.json`<br>`package-lock.json`<br>`server/models/category.model.js`<br>`server/models/product.model.js`<br>**delete:** `server/data/sampleData.js`<br>`server/data/store.js` | Run npm install, copy .env.example to .env, then npm run seed. |
| 6.2 | Member 3 | `A6.2: Register and login with bcrypt and JWT; auth middleware` | `server/middleware/auth.js`<br>`server/models/user.model.js`<br>`server/controllers/auth.controller.js`<br>`server/routes/auth.routes.js`<br>`src/js/logic.js`<br>`src/js/formRules.js`<br>`tests/logic.test.js` | requireAuth / requireRole; validateRegistration shared with the browser. |
| 6.3 | Member 1 | `A6.3: Protect listings: owner-only edit/delete (403), API wired to MySQL` | `server/controllers/products.controller.js`<br>`server/controllers/categories.controller.js`<br>`server/routes/products.routes.js`<br>`server/utils/params.js`<br>`server/app.js`<br>`server/server.js` | findOwnedProduct checks sellerId against the token user. |
| 6.4 | Member 5 | `A6.4: Pre-orders API with a transaction, and auth/order tests in requests.http` | `server/models/order.model.js`<br>`server/controllers/orders.controller.js`<br>`server/routes/orders.routes.js`<br>`requests.http` | Server recalculates prices; stock reserved and released inside transactions. |
| 6.5 | Member 5 | `A6.5: My orders page` | `src/orders.html`<br>`src/js/views/OrderListView.js` | Lists the user's orders; cancel while pending. |
| 6.6 | Member 4 | `A6.6: Navigation for guests/users/sellers and owner-only buttons` | `src/js/views/NavView.js`<br>`src/js/views/ProductDetailView.js`<br>`src/js/views/AuthFormView.js`<br>`src/index.html`<br>`src/product.html`<br>`src/product-form.html`<br>`src/cart.html`<br>`src/login.html`<br>`src/register.html`<br>`src/css/style.css` | Header shows the right links; Edit/Delete only for the owner. |
| 6.7 | Member 1 | `A6.7: Front-end login, checkout and orders in the model and controller; final docs` | `src/js/model.js`<br>`src/js/controller.js`<br>`src/js/helpers.js`<br>`src/js/config.js`<br>`README.md`<br>`AI_LOG.md`<br>`docs/PROJECT_DOCUMENTATION.md`<br>`docs/COMMIT_PLAN.md`<br>`docs/screenshots/` | Token sent with every request; tag activity-6 after this commit. |

## Contribution summary

| Member | Steps |
|---|---|
| Member 1 | 1.1, 1.6, 2.5, 3.5, 4.5, 5.3, 5.7, 6.3, 6.7 |
| Member 2 | 1.4, 2.2, 3.1, 4.1, 5.2, 6.1 |
| Member 3 | 1.5, 2.1, 3.2, 4.2, 5.1, 5.5, 6.2 |
| Member 4 | 1.2, 2.3, 3.3, 4.3, 5.6, 6.6 |
| Member 5 | 1.3, 2.4, 3.4, 4.4, 5.4, 6.4, 6.5 |

## Honesty note

The code in these snapshots was produced with AI help (Claude) from our PHP capstone, as recorded in `AI_LOG.md`. Committing it in steps shows **who is responsible for which part**; it does not replace understanding it. Before committing your step, read every file in it, run it, and be ready to explain it line by line. Fill in the "Kept / Changed / Rejected" and "Why" columns of `AI_LOG.md` honestly, and add your own entries for anything you change.
