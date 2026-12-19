# Activity 4 — Consolidation and review

We reviewed the Activity 3 code against the five Activity 4 principles. Each problem we found was fixed in its own commit. Paste each commit's GitHub link into the last column (and into section 6.3 of the project documentation).

## How we checked

1. Searched the code: `logic.js`, `format.js`, `helpers.js` and `formRules.js` for DOM words (`document`, `querySelector`, `innerHTML`…); every view for `model`; every file for `var` and `window.x =`.
2. Read each module and asked "does this file have one job?" and "is the same rule written in two places?"
3. Added `tests/architecture.test.js`, which repeats those searches automatically on every `npm test`, so a later change cannot quietly break the rules.

## Results by principle

| Principle | Result of the check |
|---|---|
| No DOM code in the logic module | Passed. `logic.js` and `format.js` have no DOM code. (`model.js` uses `localStorage` for the cart, which is storage, not the DOM.) |
| No model calls inside views | Passed. No view imports `model.js`; only `controller.js` does. |
| No stray global variables | Passed. Every file is an ES module, so top-level names stay inside the module. No `var`, no `window.x =`. |
| One responsibility per module; consistent naming | Problems found — see findings 1, 2, 3 and 4. Naming was consistent: view classes in PascalCase files with one camelCase instance exported; element ids in kebab-case except form inputs, whose ids match their field names. |
| Problems found are fixed and recorded | This file + the commits below. |

## Findings (before → after)

| # | Principle checked | Problem found | Fix applied | Commit |
|---|---|---|---|---|
| 1 | One responsibility / correctness | `model.addToCart` removed and re-appended an item when its quantity changed, so the line jumped to the bottom of the cart after a reload. `updateCartQuantity` crashed with a TypeError if the listing no longer existed. `loadProduct` repeated the category-loading line from `loadCatalog`. | Update the quantity in place with `map`; throw a clear error for a missing listing; one `ensureCategories()` helper used by both loaders. |https://github.com/criseljoyarnaizbonogan/ISDADIRITSO-ITPFE-1-FINAL-PROJECT/commit/12b61ae|
| 2 | One responsibility (business rules belong in logic.js) | The "0.5 kg steps, whole packs and pieces" rule was written in three places: `logic.js`, `CartView.js` and `ProductDetailView.js`. | New pure function `quantityStep(unit)` in `logic.js`; `validateQuantity` uses it, and the model adds `quantityStep` to each product so the views just read it. Unit test added. | https://github.com/criseljoyarnaizbonogan/ISDADIRITSO-ITPFE-1-FINAL-PROJECT/commit/542549d |
| 3 | No duplicated code in views | `ProductDetailView`, `ListingFormView` and `AuthFormView` each had their own copy of the same `showMessage` method. | One `showMessage()` in the base `View` class that writes into the element marked `data-message`. |https://github.com/criseljoyarnaizbonogan/ISDADIRITSO-ITPFE-1-FINAL-PROJECT/commit/a78c086 |
| 4 | One source of truth for rules | `formRules.js` repeated the listing rules from `validateListing` (max ≥ min, stock ≥ min, deadline before available date, delivery or pickup). Changing one would leave the other out of date. | Each listing check now runs `validateListing` and keeps the message for its own field. `validateListing` gained the "today or later" date rule that only the form had. | https://github.com/criseljoyarnaizbonogan/ISDADIRITSO-ITPFE-1-FINAL-PROJECT/commit/1ad7342 |
| 5 | Keep the principles checked | The checks above were done by hand once. | `tests/architecture.test.js` runs them on every `npm test`. |https://github.com/criseljoyarnaizbonogan/ISDADIRITSO-ITPFE-1-FINAL-PROJECT/commit/ff59019|

## Not changed (and why)

- `data.js` builds the sample listings with a helper that takes 15 positional arguments, which is easy to get wrong. We left it because Activity 5 deletes this file when the data moves to the server.
