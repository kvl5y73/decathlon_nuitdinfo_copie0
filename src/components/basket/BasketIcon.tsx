import { ShoppingBasket } from 'lucide-react';

export function BasketIconButton({
  state,
  itemCount,
  dispatch,
}: {
  state: any;
  itemCount: number;
  dispatch: (action: any) => void;
}) {
  return (
    <button
      type="button"
      aria-label={`Panier, ${itemCount} article${itemCount > 1 ? 's' : ''}`}
      aria-expanded={state.isOpen}
      className="relative w-10 h-10 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-center transition-colors"
      onClick={() => dispatch({ type: 'TOGGLE_DRAWER' })}
    >
      <ShoppingBasket className="w-5 h-5" />
      {itemCount > 0 && (
        <span className="absolute top-0 right-0 flex w-5 h-5 items-center justify-center rounded-full bg-brand-500 text-white text-[10px] font-bold border-2 border-white dark:border-gray-950 ring-1">
          {itemCount > 9 ? '9+' : itemCount}
        </span>
      )}
    </button>
  );
}
