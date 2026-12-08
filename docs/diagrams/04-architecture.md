# Architecture

A static single-page app: there is no server code, middleware or database.

## Client architecture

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
