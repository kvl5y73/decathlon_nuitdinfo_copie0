# Main application workflow

## Visitor journey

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
