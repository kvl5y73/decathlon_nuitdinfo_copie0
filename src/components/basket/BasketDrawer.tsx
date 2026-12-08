import { useCallback } from 'react';
import { useBasket } from '../../store/basketContext';
import { Button } from '../ui/Button';
import { X, ChevronRight } from 'lucide-react';

interface BasketDrawerProps {
  products: { id: string; name: string }[];
}

export function BasketDrawer({ products }: BasketDrawerProps) {
  const { state, dispatch, setQty, removeItem, itemCount, subtotal } = useBasket();

  if (!state.isOpen) return null;

  const findProduct = (productId: string) => products.find((p) => p.id === productId);

  const handleCheckout = useCallback(() => {
    alert(
      `Commande simulée : ${state.items.reduce((s, i) => s + i.qty, 0)} article${
        state.items.reduce((s, i) => s + i.qty, 0) > 1 ? 's' : ''
      } pour ${new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(
        subtotal
      )}.\n(Ceci est une démonstration — aucun paiement réel.)`
    );
    dispatch({ type: 'CLEAR' });
    dispatch({ type: 'SET_OPEN', open: false });
  }, [state.items, subtotal, dispatch]);

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity"
        aria-hidden="true"
        onClick={() => dispatch({ type: 'SET_OPEN', open: false })}
      />
      <div
        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-2xl transform transition-transform duration-300 translate-x-0"
        role="dialog"
        aria-modal="true"
        aria-label="Panier"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Panier ({itemCount})
          </h2>
          <button
            type="button"
            aria-label="Fermer le panier"
            className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center text-gray-500"
            onClick={() => dispatch({ type: 'SET_OPEN', open: false })}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {state.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="text-gray-500 dark:text-gray-400 text-sm">Votre panier est vide.</p>
            </div>
          ) : (
            state.items.map((item) => {
              const product = findProduct(item.productId);
              return (
                <div key={item.skuId} className="flex gap-3">
                  <img
                    src={item.image}
                    alt=""
                    className="w-16 h-16 rounded-xl object-cover bg-gray-100 dark:bg-gray-800"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Taille {item.size} · {product ? product.name : ''}
                    </p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-0.5">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(
                        item.price
                      )}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => setQty(item.skuId, Math.max(1, item.qty - 1))}
                        className="w-7 h-7 rounded-md flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                        aria-label="Diminuer"
                      >
                        <ChevronRight className="w-3 h-3 rotate-180" />
                      </button>
                      <span className="w-5 text-xs text-center text-gray-700 dark:text-gray-300">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty(item.skuId, item.qty + 1)}
                        className="w-7 h-7 rounded-md flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                        aria-label="Augmenter"
                      >
                        <ChevronRight className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.skuId)}
                        className="ml-2 text-xs underline text-red-500 hover:text-red-700 dark:hover:text-red-400"
                        aria-label="Supprimer"
                      >
                        Retirer
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
            <div className="flex justify-between text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
              <span>Total</span>
              <span>
                {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(subtotal)}
              </span>
            </div>
            <Button variant="brand" size="lg" onClick={handleCheckout} className="w-full">
              Commander ({itemCount})
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
