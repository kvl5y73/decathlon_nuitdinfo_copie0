# Test results

Run on 2026-12-09 with Node 24.19.0 and Vitest 5.

```bash
npm test
```

**71 tests: 59 passed, 12 expected failures (known bugs), 0 unexpected failures.**

| File | Covers | Tests |
|---|---|---|
| `tests/unit/products.test.ts` | Data loading, SKU normalization, tier scoring, helpers | 16 |
| `tests/unit/stores.test.tsx` | Basket, preferences, toast and fly-to stores | 10 |
| `tests/components/add-to-basket.test.tsx` | Size choice, quantity, undo, sold-out states | 5 |
| `tests/components/widgets.test.tsx` | Size guide and finder validation, kit, repairability, 3D fallback | 13 |
| `tests/components/ai-and-listen.test.tsx` | AI rewrite (fallback and mocked API), speech | 4 |
| `tests/pages/app.test.tsx` | Every page state, product switching, basket and checkout | 11 |
| `tests/pages/known-bugs.test.tsx` | Confirmed defects | 12 |

## Isolation

The app has no database. Tests run in jsdom with `localStorage` cleared before each
test, `fetch` rejecting unless a test mocks it, LLM variables forced empty, and
small synthetic fixtures (`tests/fixtures/challenge.ts`) in place of the remote JSON.
`@google/model-viewer` is stubbed because jsdom has no WebGL.

## Not covered

- **Authentication, roles, 403 and redirects:** the app has none.
- **HTTP status codes:** it is a static single-page app; page tests assert what renders.
- **Visual layout and real 3D rendering:** see the screenshots.

## Known bugs

The app's source was not changed. Each row below is written as a test of the
*correct* behaviour marked `it.fails`; after fixing one, change `bug(` to `it(`.
`SHOW_BUGS=1 npx vitest run tests/pages/known-bugs.test.tsx` prints the failures.

| # | Bug | Where |
|---|---|---|
| B1 | Bike size finder recommends XL to everyone (sizes have no digits to compare) | `SizeFinder.tsx` |
| B2 | Two sizes of the shoe merge into one basket line with the first size | `basketContext.tsx`, `AddToBasket.tsx` |
| B3 | "Pack 3" of socks is charged 3 × the 3-pack price (11,37 € instead of 3,79 €) | `ProductPage.tsx` |
| B4 | Picking a sock size can switch to a sold-out SKU although another colour is in stock | `ProductPage.tsx` |
| B5 | The toast's "Annuler" removes the whole line, not only the last addition | `AddToBasket.tsx` |
| B6 | Saved theme and accessibility settings are overwritten on load | `appContext.tsx` |
| B7 | The AI Débutant/Expert switch only appears once AI mode is on, and nothing turns it on | `AiToggle.tsx` |
| B8 | The bike (category `gravel`) shows tennis scenarios and a washing-machine care note | `ProductPage.tsx` |
| B9 | Socks match `chauss` and show running-shoe scenarios and a resoling note | `ProductPage.tsx` |
| B10 | Remote product HTML is injected unsanitized (cross-site scripting risk) | `ProductPage.tsx` |
| B11 | Only bike size XS can be chosen | `AddToBasket.tsx` |
| B12 | The shoe size guide does not select the size it recommends | `ProductPage.tsx`, `AddToBasket.tsx` |

## Other defects (seen in screenshots, lint or code, no test)

| Bug | Evidence |
|---|---|
| Basket drawer is clipped to the header, so its content overlaps the page | screenshots 16, 17 |
| "Produit introuvable" is almost invisible (light text on light background) | screenshot 23 |
| The running shoe's 3D model is a sock (`public/models/sock.glb`) | screenshot 03 |
| The shoe's photo, logo and bottle image URLs return HTTP 410 | screenshot run log, screenshot 21 |
| Shoe size-guide error messages end with "sélectionnée ci-dessus si disponible" | screenshot 09 |
| Hooks are called after an early return (React warns; `npm run lint` errors) | `BasketDrawer.tsx`, `Listen.tsx` |
| The text-size option sets a CSS variable that no style reads | `index.css`, `appContext.tsx` |
| The quantity "+" button has no accessible name | `AddToBasket.tsx` |
| `index.html` links `/vite.svg`, which does not exist | `index.html` |
| `VITE_LLM_KEY` is embedded in the public bundle | `AiToggle.tsx` |
| `src/lib/renderFrames.ts` is never imported | — |
