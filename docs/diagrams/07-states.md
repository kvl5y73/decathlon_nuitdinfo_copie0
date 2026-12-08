# State diagrams

## Basket line lifecycle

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

## 3D viewer lifecycle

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
