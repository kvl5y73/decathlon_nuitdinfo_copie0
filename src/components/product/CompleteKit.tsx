import { useCallback } from 'react';
import { useBasket } from '../../store/basketContext';
import { Button } from '../ui/Button';
import { type ProductAccessory } from '../../data/types';

interface CompleteKitProps {
  title: string;
  subtitle: string;
  accessories: ProductAccessory[];
  addAll: () => void;
  added: boolean;
}

export function CompleteKit({ title, subtitle, accessories, addAll, added }: CompleteKitProps) {
  const { addItem } = useBasket();
  const handleAddOne = useCallback(
    (a: ProductAccessory) => () => {
      addItem(
        { id: a.id, skus: [], catchline: a.name } as any,
        a.skuId ?? a.id,
        'TU',
        a.name,
        a.price,
        a.image
      );
    },
    [addItem]
  );

  return (
    <section className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>
        </div>
        {accessories.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={addAll}
            disabled={added}
            className={added ? 'opacity-60 pointer-events-none' : ''}
          >
            {added ? 'Tout ajouté ✓' : `Tout ajouter (${accessories.length})`}
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {accessories.map((a) => (
          <div
            key={a.id}
            className="flex flex-col gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 p-3"
          >
            <img src={a.image} alt={a.name} className="w-full h-20 rounded-lg object-cover bg-gray-100 dark:bg-gray-800" />
            <p className="text-xs font-medium text-gray-900 dark:text-gray-100 leading-tight">{a.name}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">{a.reason}</p>
            <div className="flex items-baseline gap-1 mt-auto">
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{a.price.toFixed(2)} €</span>
              <Button variant="ghost" size="sm" onClick={handleAddOne(a)}>
                + Ajouter
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
