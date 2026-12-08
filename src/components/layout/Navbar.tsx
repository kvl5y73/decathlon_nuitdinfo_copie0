import { useApp } from '../../store/appContext';
import { useBasket } from '../../store/basketContext';
import { Logo } from './Logo';
import { BasketIconButton } from '../basket/BasketIcon';
import { BasketDrawer } from '../basket/BasketDrawer';

interface NavbarProps {
  products: { id: string; name: string; tier: string }[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function Navbar({ products, activeId, onSelect }: NavbarProps) {
  const { state, itemCount, dispatch } = useBasket();
  const { toggleTheme, resolvedTheme } = useApp();

  return (
    <div className="sticky top-0 z-30 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex items-center gap-3 py-3">
          <Logo />
          <div className="flex-1 overflow-hidden sm:px-6 lg:px-8" role="group" aria-label="Produits">
            <div className="flex gap-2">
              {products.map((p) => {
                const active = activeId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSelect(p.id)}
                    className={`flex-1 min-w-0 whitespace-nowrap overflow-hidden overflow-ellipsis px-4 py-2 text-sm font-medium transition-all border text-center ${
                      active
                        ? 'bg-brand-500 text-white border-brand-500 shadow-sm'
                        : 'border-transparent bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {p.name}
                    <span className="ml-1.5 text-[10px] inline-block px-1.5 py-0.5 rounded-full border opacity-70 {active ? 'border-white text-white' : 'border-current text-current'}">
                      {p.tier}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            aria-label={resolvedTheme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
            className="w-9 h-9 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center justify-center transition-colors shrink-0"
            onClick={toggleTheme}
          >
            {resolvedTheme === 'dark' ? (
              <span className="w-5 h-5 text-yellow-500">☀</span>
            ) : (
              <span className="w-5 h-5 text-gray-600">☾</span>
            )}
          </button>
          <BasketIconButton state={state} itemCount={itemCount} dispatch={dispatch} />
        </div>
      </div>
      <BasketDrawer products={products} />
    </div>
  );
}
