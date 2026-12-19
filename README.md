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
    app.js             entry module, runs the set-up for the current page
    data.js            sample listings and categories
    render.js          template-literal HTML for cards and details
    validation.js      inline form prevalidation
    formRules.js       extra rules HTML attributes cannot express
    logic.js           business rules as pure functions (no DOM), throw ValidationError
    format.js          Intl.NumberFormat (PHP) and Intl.DateTimeFormat helpers
    cart.js            pre-order cart saved in localStorage
tests/
  logic.test.js        node:test unit tests for logic.js
```

## Team

See `docs/COMMIT_PLAN.md` for who commits what in each activity, and `AI_LOG.md` for our AI usage log.
