# Page and route map

There is no router library. One HTML page reads the `product` query parameter, and every visitor has the same access.

## Route map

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
