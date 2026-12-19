# IsdaDiretso (ITPFE 1 edition)

Fisherfolk-to-consumer seafood pre-ordering for Mati City, Davao Oriental.
Sellers post the catch they expect to land with a pre-order deadline; customers reserve a quantity before the deadline and choose delivery or pickup.

This repository is the ITPFE 1 – Web Systems and Technologies 2 version of our IsdaDiretso capstone, rebuilt with HTML, CSS and vanilla JavaScript (ES modules) on the front end. It grows one activity at a time; each finished activity is tagged `activity-1` … `activity-6`.

## Run it (Activities 1–4)

The pages use ES modules, which browsers refuse to load from `file://`. Serve the `src/` folder instead:

- **VS Code:** install the *Live Server* extension, right-click `src/index.html` → *Open with Live Server*.
- **or** with Python: `cd src` then `python -m http.server 5500`, and open http://localhost:5500

Unit tests for the business rules (Node.js 20 or newer): `npm test`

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
    controller.js      entry module; connects the model and the views (publisher–subscriber)
    model.js           application state + functions that change it (no DOM)
    logic.js           business rules as pure functions (no DOM), throw ValidationError
    format.js          Intl.NumberFormat (PHP) and Intl.DateTimeFormat helpers
    formRules.js       extra form rules HTML attributes cannot express
    config.js          shared settings
    helpers.js         DOM-free utilities (escapeHTML, wait, toLocalInput)
    data.js            sample listings and categories
    views/
      View.js          base class: render, updateFields, renderSpinner, renderError, renderMessage
      ProductListView.js, ResultCountView.js, FilterView.js, ProductDetailView.js,
      CartView.js, SummaryView.js, CheckoutView.js, ListingFormView.js,
      AuthFormView.js, NavView.js, MessageView.js
      markup.js        markup shared by several views
      validation.js    inline form prevalidation helper used by the form views
tests/
  logic.test.js        node:test unit tests for logic.js
  architecture.test.js checks the Activity 4 rules (no DOM in logic, views never import the model…)
docs/
  REVIEW.md            Activity 4 review findings, before and after
```

## Team

See `docs/COMMIT_PLAN.md` for who commits what in each activity, and `AI_LOG.md` for our AI usage log.
