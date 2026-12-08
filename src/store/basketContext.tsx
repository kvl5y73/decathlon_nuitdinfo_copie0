import { createContext, useContext, useReducer, useCallback, useRef, useEffect, useMemo } from 'react';
import type { CartItem, Product } from '../data/types';


export interface BasketState {
  items: CartItem[];
  isOpen: boolean;
  lastAdded: CartItem | null;
  lastRemoved: CartItem | null;
  removedAt: number | null;
}

type BasketAction =
  | { type: 'ADD'; item: CartItem }
  | { type: 'REMOVE'; skuId: string }
  | { type: 'SET_QTY'; skuId: string; qty: number }
  | { type: 'CLEAR' }
  | { type: 'TOGGLE_DRAWER' }
  | { type: 'SET_OPEN'; open: boolean }
  | { type: 'UNDO_REMOVE' };

const initialState: BasketState = {
  items: [],
  isOpen: false,
  lastAdded: null,
  lastRemoved: null,
  removedAt: null,
};

function basketReducer(state: BasketState, action: BasketAction): BasketState {
  switch (action.type) {
    case 'ADD': {
      const existing = state.items.find((i) => i.skuId === action.item.skuId);
      const items = existing
        ? state.items.map((i) =>
            i.skuId === action.item.skuId ? { ...i, qty: i.qty + action.item.qty } : i
          )
        : [...state.items, action.item];
      return { ...state, items, lastAdded: action.item };
    }
    case 'REMOVE': {
      const removed = state.items.find((i) => i.skuId === action.skuId);
      return {
        ...state,
        items: state.items.filter((i) => i.skuId !== action.skuId),
        lastRemoved: removed ?? state.lastRemoved,
        removedAt: removed ? Date.now() : state.removedAt,
        lastAdded: state.lastAdded?.skuId === action.skuId ? null : state.lastAdded,
      };
    }
    case 'SET_QTY':
      return {
        ...state,
        items: state.items.map((i) =>
          i.skuId === action.skuId ? { ...i, qty: Math.max(1, action.qty) } : i
        ),
      };
    case 'CLEAR':
      return { ...initialState };
    case 'TOGGLE_DRAWER':
      return { ...state, isOpen: !state.isOpen };
    case 'SET_OPEN':
      return { ...state, isOpen: action.open };
    case 'UNDO_REMOVE':
      if (!state.lastRemoved) return state;
      return {
        ...state,
        items: [...state.items, state.lastRemoved],
        lastAdded: state.lastRemoved,
        lastRemoved: null,
        removedAt: null,
      };
    default:
      return state;
  }
}

interface BasketContextValue {
  state: BasketState;
  dispatch: React.Dispatch<BasketAction>;
  addItem: (
    product: Product,
    skuId: string,
    size: string,
    name: string,
    price: number,
    image: string,
    qty?: number
  ) => void;
  removeItem: (skuId: string) => void;
  setQty: (skuId: string, qty: number) => void;
  undo: () => void;
  canUndo: boolean;
  itemCount: number;
  subtotal: number;
}

export const BasketContext = createContext<BasketContextValue | null>(null);

const UNDO_WINDOW_MS = 6000;

export function BasketProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(basketReducer, initialState);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (undoTimer.current) clearTimeout(undoTimer.current);
    const removed = state.lastRemoved;
    if (removed && state.removedAt) {
      undoTimer.current = setTimeout(() => {
        dispatch({ type: 'REMOVE', skuId: removed.skuId }); // expire undo entry
      }, UNDO_WINDOW_MS - (Date.now() - state.removedAt));
    }
    return () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
    };
  }, [state.lastRemoved, state.removedAt]);

  const { itemCount, subtotal, canUndo } = useMemo(() => {
    const itemCount = state.items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = state.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const canUndo = Boolean(
      state.lastRemoved && state.removedAt && Date.now() - state.removedAt < UNDO_WINDOW_MS
    );
    return { itemCount, subtotal, canUndo };
  }, [state.items, state.lastRemoved, state.removedAt]);

  const addItem = useCallback(
    (
      product: Product,
      skuId: string,
      size: string,
      name: string,
      price: number,
      image: string,
      qty = 1
    ) => {
      dispatch({
        type: 'ADD',
        item: {
          productId: product.id,
          skuId,
          size,
          qty,
          name,
          price,
          image,
        },
      });
      if (undoTimer.current) clearTimeout(undoTimer.current);
    },
    []
  );

  const removeItem = useCallback((skuId: string) => {
    dispatch({ type: 'REMOVE', skuId });
  }, []);

  const setQty = useCallback((skuId: string, qty: number) => {
    dispatch({ type: 'SET_QTY', skuId, qty });
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: 'UNDO_REMOVE' });
    if (undoTimer.current) clearTimeout(undoTimer.current);
  }, []);

  return (
    <BasketContext.Provider
      value={{
        state,
        dispatch,
        addItem,
        removeItem,
        setQty,
        undo,
        canUndo,
        itemCount,
        subtotal,
      }}
    >
      {children}
    </BasketContext.Provider>
  );
}

export const useBasket = (): BasketContextValue => {
  const ctx = useContext(BasketContext);
  if (!ctx) throw new Error('useBasket must be used within a BasketProvider');
  return ctx;
};
