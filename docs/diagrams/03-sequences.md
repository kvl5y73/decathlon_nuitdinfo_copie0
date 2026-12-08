# Sequence diagrams

## Loading a product page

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

## Adding to basket and ordering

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
