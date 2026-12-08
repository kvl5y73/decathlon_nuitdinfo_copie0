/* Shared, framework- small store so any component can locate the basket icon
   for the thumbnail fly-to animation. */
export interface RectStore {
  basketIcon: DOMRect | null;
}

export const flyToStore: RectStore = { basketIcon: null };

export function setBasketIconRect(rect: DOMRect | null) {
  flyToStore.basketIcon = rect;
}
