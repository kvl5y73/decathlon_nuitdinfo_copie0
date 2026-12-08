# Caméléon — adaptive product page

A product page that changes its layout to match the product: simple products get a
simple page, technical products a rich one. Built for the Nuit de l'Info 2026
"Smart Product Description" challenge (Decathlon).

## Features

- **Three templates picked from the data:** simple (socks), standard (running shoe), technical (bike).
- **Size help:** foot length to EU size, and a bike size finder.
- **Basket:** add, undo, edit quantities and a simulated order (no payment, kept in memory only).
- **3D viewer** with a rotation slider and photo fallback.
- **Accessibility:** reading mode, dyslexia-friendly font, text-to-speech, light and dark theme.
- **AI description rewrite** through an optional LLM endpoint, with static fallback.

Several of these have defects, including some in pricing, sizing, saved preferences
and the basket drawer. The AI switch cannot currently be turned on from the interface.
See [known bugs](docs/TESTS.md#known-bugs).

## Tech stack

React 19, TypeScript, Vite 8, Tailwind CSS 3, `@google/model-viewer`, lucide-react.
Tests use Vitest and Testing Library; screenshots use Playwright. There is no backend or database.

## Roles

None. There are no accounts: every visitor has the same access.

## Setup

Requires Node.js 22.22.2 or later in the 22 line, or 24.15 or later (needed by the test tooling).

```bash
npm install
```

```bash
npm run dev
```

The app opens on http://localhost:5173. The socks and bike data are fetched at runtime from the
[challenge repository](https://github.com/Weamix/nuit_info_2026_decathlon_smart_description);
without a network only the shoe is shown.

Production build and preview:

```bash
npm run build
```

```bash
npm run preview
```

### Optional AI settings

Copy `.env.example` to `.env.local` and set `VITE_LLM_ENDPOINT` and `VITE_LLM_KEY`.
Vite puts `VITE_*` values in the public bundle, so never deploy a private key this way.

## Tests

```bash
npm test
```

Results and coverage notes are in [docs/TESTS.md](docs/TESTS.md).

## Regenerating screenshots

Install the browser once:

```bash
npx playwright install chromium
```

Then capture (needs a network connection; starts its own server on port 5199 or the next free one):

```bash
npm run screenshots
```

## Project structure

```
src/data/        product types, loader and tier scoring, local shoe product
src/store/       basket, preferences and toast contexts
src/components/  layout, product, basket and UI components
tests/           unit, component and page tests
scripts/         screenshot capture
docs/            diagrams, test results, screenshots
```

## Diagrams

Sources are in [docs/diagrams](docs/diagrams). There is no authentication diagram or
403 page because the app has no accounts or permissions.

## Main application workflow

### Visitor journey

```mermaid
%%{init: {'theme':'dark','themeVariables':{'primaryColor':'#22262b','primaryTextColor':'#e6e6e6','primaryBorderColor':'#8b949e','lineColor':'#c9d1d9','fontSize':'13px'}}}%%
flowchart LR
  A[Open the app] --> B[Load three products]
  B --> C{Product id found?}
  C -- No --> D[Produit introuvable screen]
  D -- Retry --> A
  C -- Yes --> E{Product tier?}
  E -- simple --> F[Pick shoe size, pack]
  E -- standard --> G[3D view, size guide]
  E -- technical --> H[Spec tabs, size finder]
  F --> I{Selected SKU available?}
  G --> I
  H --> I
  I -- No --> J[Offer back-in-stock notice]
  I -- Yes --> K[Add to basket]
  K --> L[Open basket drawer]
  L --> M{Order or keep browsing?}
  M -- Browse --> E
  M -- Order --> N[Simulated order alert]
  N --> O[Basket cleared]
```

The product comes from `?product=<id>`, defaulting to the first one loaded. The back-in-stock button only changes its own label; nothing is sent. The simple template also has its own **Ajouter au panier — Pack** button that adds without the availability check.

## Data model

There is no database. These are the TypeScript interfaces in `src/data/types.ts`; the data lives in memory.

### Entity relationships

```mermaid
%%{init: {'theme':'dark','themeVariables':{'primaryColor':'#22262b','primaryTextColor':'#e6e6e6','primaryBorderColor':'#8b949e','lineColor':'#c9d1d9','fontSize':'13px'}}}%%
erDiagram
  Product ||--o{ ProductSku : skus
  Product ||--o{ Functionality : functionalities
  Product ||--|| ClimateImpact : climateImpactKgCO2e
  Product ||--o{ ProductReview : reviews
  Product ||--o{ ProductAccessory : accessories
  ProductSku ||--o{ SizeGroup : sizeGroups
  SizeGroup ||--o{ SizeGroupItem : sizeGroupItems
  ProductSku ||--o{ CartItem : "referenced by skuId"

  Product {
    string id PK
    string brandLabel
    string catchline
    string description "HTML"
    string tier "simple, standard, technical"
    number complexityScore
    string[] images
    string model3d "optional"
  }
  ProductSku {
    string skuId PK
    string size
    number price
    string currency
    boolean outOfStock
    boolean onlineAvailability
    string stockLevel "number, low or many"
    number itemQuantity "optional"
  }
  Functionality {
    string functionalityTitle
    string functionalityValue
  }
  ClimateImpact {
    string total
    string production
    string transport
    string use
    string endOfLife
  }
  ProductReview {
    string id PK
    string author
    number rating
    string useCase
  }
  ProductAccessory {
    string id PK
    string name
    number price
    string reason
  }
  SizeGroup {
    string id PK
    string label
  }
  SizeGroupItem {
    string id PK
    string label
    number order
  }
  CartItem {
    string productId FK
    string skuId FK
    string size
    number qty
    number price
  }
```

An accessory added from the kit becomes a `CartItem` whose `skuId` is the accessory id. Reviews and climate impact are loaded but no component displays them.

## Sequence diagrams

### Loading a product page

```mermaid
%%{init: {'theme':'dark','themeVariables':{'primaryColor':'#22262b','primaryTextColor':'#e6e6e6','primaryBorderColor':'#8b949e','lineColor':'#c9d1d9','fontSize':'13px'}}}%%
sequenceDiagram
  actor V as Visitor
  participant A as App
  participant L as loadProducts
  participant G as GitHub raw
  participant P as ProductPage
  V->>A: Open /?product=id
  A->>L: loadProducts()
  loop chaussettes.json, velo.json
    L->>G: fetch(file)
    alt Response OK
      G-->>L: Raw product JSON
      L->>L: Normalize and score tier
    else Request fails
      G-->>L: Error
      L->>L: Warn and skip
    end
  end
  L->>L: Append local shoe product
  L-->>A: Product list
  alt Id matches a product
    A->>P: Render template for tier
    P-->>V: Product page
  else Unknown id
    A-->>V: Produit introuvable
  end
```

### Adding to basket and ordering

```mermaid
%%{init: {'theme':'dark','themeVariables':{'primaryColor':'#22262b','primaryTextColor':'#e6e6e6','primaryBorderColor':'#8b949e','lineColor':'#c9d1d9','fontSize':'13px'}}}%%
sequenceDiagram
  actor V as Visitor
  participant F as AddToBasket
  participant B as BasketContext
  participant T as ToastContext
  participant D as BasketDrawer
  V->>F: Choose size and quantity
  V->>F: Click Ajouter
  F->>B: addItem(product, skuId, size, qty)
  B->>B: Merge lines by skuId
  F->>T: Show "Ajouté" toast
  opt Click Annuler
    T->>B: removeItem(skuId)
  end
  V->>D: Open basket icon
  D->>B: Read items and subtotal
  V->>D: Click Commander
  D-->>V: Alert: simulated order
  D->>B: CLEAR and close drawer
```

## Architecture

A static single-page app: there is no server code, middleware or database.

### Client architecture

```mermaid
%%{init: {'theme':'dark','themeVariables':{'primaryColor':'#22262b','primaryTextColor':'#e6e6e6','primaryBorderColor':'#8b949e','lineColor':'#c9d1d9','fontSize':'13px'}}}%%
flowchart LR
  U[Browser] --> M[main.tsx]
  M --> A[App: query-param routing]
  A --> DL[data/products.ts loader]
  DL --> GH[GitHub raw JSON]
  DL --> SH[data/shoe.ts]
  A --> CT[Basket, App, Toast contexts]
  CT --> NV[Navbar and BasketDrawer]
  CT --> PP[ProductPage]
  PP --> TP[Simple, Standard, Technical templates]
  TP --> MV[model-viewer sock.glb]
  PP --> AI[AiToggle]
  AI -.-> LLM[Optional LLM endpoint]
  PP --> TTS[Web Speech API]
  CT --> LS[(localStorage)]
  AI --> LS
  TP -.-> CDN[Decathlon image CDN]
```

`localStorage` holds theme, accessibility preferences and the AI text cache. The basket is kept in memory only.

## Page and route map

There is no router library. One HTML page reads the `product` query parameter, and every visitor has the same access.

### Route map

```mermaid
%%{init: {'theme':'dark','themeVariables':{'primaryColor':'#22262b','primaryTextColor':'#e6e6e6','primaryBorderColor':'#8b949e','lineColor':'#c9d1d9','fontSize':'13px'}}}%%
flowchart LR
  R[GET /] --> Q{product parameter?}
  Q -- Absent --> F[First loaded product]
  Q -- 300219 --> S[Socks: simple template]
  Q -- 342976 --> B[Bike: technical template]
  Q -- shoe-kiprun-kd900 --> K[Shoe: standard template]
  Q -- Unknown --> N[Produit introuvable]
  F --> S
```

| Method | URL | Handler | Access |
|---|---|---|---|
| GET | `/` | `App` → `ProductPage` (first product) | Everyone |
| GET | `/?product=300219` | `App` → `SimpleTemplate` | Everyone |
| GET | `/?product=342976` | `App` → `TechnicalTemplate` | Everyone |
| GET | `/?product=shoe-kiprun-kd900` | `App` → `StandardTemplate` | Everyone |
| GET | `/?product=<unknown>` | `App` "Produit introuvable" screen (HTTP 200) | Everyone |
| GET | `/models/sock.glb` | Static file | Everyone |

The ids `300219` and `342976` come from the remote challenge JSON. The basket is a drawer, not a route. There are no 403 pages and no server-side 404 page.

## State diagrams

### Basket line lifecycle

```mermaid
%%{init: {'theme':'dark','themeVariables':{'primaryColor':'#22262b','primaryTextColor':'#e6e6e6','primaryBorderColor':'#8b949e','lineColor':'#c9d1d9','fontSize':'13px'}}}%%
stateDiagram-v2
  direction LR
  [*] --> InBasket : ADD
  InBasket --> InBasket : ADD same SKU, SET_QTY
  InBasket --> Removed : REMOVE (Retirer or Annuler)
  Removed --> InBasket : ADD again
  InBasket --> [*] : CLEAR (order)
  Removed --> [*] : CLEAR
```

### 3D viewer lifecycle

```mermaid
%%{init: {'theme':'dark','themeVariables':{'primaryColor':'#22262b','primaryTextColor':'#e6e6e6','primaryBorderColor':'#8b949e','lineColor':'#c9d1d9','fontSize':'13px'}}}%%
stateDiagram-v2
  direction LR
  [*] --> Loading : model3d set
  [*] --> Photo : no model3d
  Loading --> AutoSpin : load event
  Loading --> Ready : load, reduced motion
  Loading --> Photo : error event
  AutoSpin --> Ready : spin ends or interaction
  Ready --> Ready : drag, slider, view buttons
```

## Screenshots

Captured at 1440px wide. The checkout confirmation is a native browser alert, so it is not shown.

### 01. Loading the product data

![Loading the product data](docs/screenshots/01-loading.png)

### 02. Simple template: socks

![Simple template: socks](docs/screenshots/02-socks-simple-page.png)

### 03. Standard template: running shoe (the 3D model is a sock, a known bug)

![Standard template: running shoe (the 3D model is a sock, a known bug)](docs/screenshots/03-shoe-standard-page.png)

### 04. Technical template: bike, geometry tab

![Technical template: bike, geometry tab](docs/screenshots/04-bike-technical-page.png)

### 05. Bike: transmission tab

![Bike: transmission tab](docs/screenshots/05-bike-tab-transmission.png)

### 06. Bike: wheels tab

![Bike: wheels tab](docs/screenshots/06-bike-tab-wheels.png)

### 07. Bike: weight tab

![Bike: weight tab](docs/screenshots/07-bike-tab-weight.png)

### 08. Shoe size guide result

![Shoe size guide result](docs/screenshots/08-shoe-size-guide-result.png)

### 09. Shoe size guide validation error

![Shoe size guide validation error](docs/screenshots/09-shoe-size-guide-error.png)

### 10. Bike size finder result

![Bike size finder result](docs/screenshots/10-bike-size-finder-result.png)

### 11. Bike size finder validation error

![Bike size finder validation error](docs/screenshots/11-bike-size-finder-error.png)

### 12. Socks foot-length guide

![Socks foot-length guide](docs/screenshots/12-socks-foot-length-guide.png)

### 13. Sold-out selection

![Sold-out selection](docs/screenshots/13-socks-sold-out.png)

### 14. Back-in-stock button after clicking

![Back-in-stock button after clicking](docs/screenshots/14-socks-notify-me.png)

### 15. Confirmation after adding to the basket

![Confirmation after adding to the basket](docs/screenshots/15-shoe-added-toast.png)

### 16. Empty basket (drawer layout is broken)

![Empty basket (drawer layout is broken)](docs/screenshots/16-basket-empty.png)

### 17. Basket with items (drawer layout is broken)

![Basket with items (drawer layout is broken)](docs/screenshots/17-basket-with-items.png)

### 18. Reading mode

![Reading mode](docs/screenshots/18-reading-mode.png)

### 19. Dyslexia font, 130% text setting selected

![Dyslexia font, 130% text setting selected](docs/screenshots/19-dyslexia-font-large-text.png)

### 20. Dark theme

![Dark theme](docs/screenshots/20-dark-theme.png)

### 21. 3D model fails to load

![3D model fails to load](docs/screenshots/21-3d-view-unavailable.png)

### 22. Remote data unavailable: only the shoe

![Remote data unavailable: only the shoe](docs/screenshots/22-remote-data-unavailable.png)

### 23. Unknown product id

![Unknown product id](docs/screenshots/23-product-not-found.png)
