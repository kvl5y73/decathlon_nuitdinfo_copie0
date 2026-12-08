import { useCallback, useEffect, useState } from 'react';
import { useBasket } from '../../store/basketContext';
import { useAddToBasketToast } from './Toast';
import { Button } from '../ui/Button';
import { SizeChip } from '../ui/SizeChip';
import { priceLabel } from '../../data/products';
import type { Product, ProductSku } from '../../data/types';
import { flyToStore } from '../../store/flyToStore';
import { Minus, Plus, Truck, AlertCircle, Clock } from 'lucide-react';

export interface AddToBasketProps {
  product: Product;
  sku: ProductSku;
  image: string;
}

function flattenSizes(sku: ProductSku): { label: string; id: string | number }[] {
  const seen = new Set<string>();
  return sku.sizeGroups
    .flatMap((g) => g.sizeGroupItems)
    .filter((item) => {
      if (seen.has(String(item.id))) return false;
      seen.add(String(item.id));
      return true;
    })
    .map((item) => ({ label: item.label, id: item.id }));
}

export function AddToBasket({ product, sku, image }: AddToBasketProps) {
  const { state, addItem, removeItem } = useBasket();
  const showToast = useAddToBasketToast();
  const [selectedSize, setSelectedSize] = useState<string>(sku.sizeValueLabel);
  const [qty, setQty] = useState(1);
  const [notified, setNotified] = useState(false);
  const [fly, setFly] = useState<{ active: boolean; from: DOMRect | null; to: DOMRect | null } | null>(null);

  const sizes = flattenSizes(sku);
  const outOfStock = sku.outOfStock || !sku.onlineAvailability;
  const lowStock = typeof sku.stockLevel === 'string' && sku.stockLevel === 'low';
  const stockLeft = typeof sku.stockLevel === 'number' ? sku.stockLevel : undefined;
  const justAddedSame =
    state.lastAdded?.skuId === sku.skuId && state.lastAdded?.size === selectedSize;

  const handleSize = useCallback((v: string) => {
    setSelectedSize(v);
  }, []);

  const handleAdd = useCallback(() => {
    if (outOfStock) return;
    const el = document.querySelector('img.product-fly-source');
    const from = el ? el.getBoundingClientRect() : null;
    const to = flyToStore.basketIcon ?? null;
    setFly({ active: true, from, to });
    addItem(product, sku.skuId, selectedSize, product.catchline || product.id, sku.price, image, qty);
    showToast(product.catchline || 'Produit', selectedSize, sku.price, () => removeItem(sku.skuId));
  }, [product, sku, selectedSize, qty, image, outOfStock, addItem, showToast]);

  useEffect(() => {
    if (!fly?.active) return;
    const { from, to } = fly;
    if (!from || !to) return;
    const flyer = document.createElement('img');
    flyer.src = image;
    flyer.alt = '';
    Object.assign(flyer.style, {
      position: 'fixed',
      left: `${from.left}px`,
      top: `${from.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
      borderRadius: '12px',
      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)',
      zIndex: '600',
      pointerEvents: 'none',
      transition: 'all 450ms cubic-bezier(0.4, 0, 0.2, 1)',
      willChange: 'transform, opacity',
    });
    document.body.appendChild(flyer);

    requestAnimationFrame(() => {
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      flyer.style.transform = `translate(${dx}px, ${dy}px) scale(0.35)`;
      flyer.style.opacity = '0.5';
    });

    const timer = setTimeout(() => {
      flyer.remove();
      setFly(null);
    }, 480);
    return () => {
      clearTimeout(timer);
      flyer.remove();
      setFly(null);
    };
  }, [fly, image]);

  if (outOfStock) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-gray-100">
          <AlertCircle className="w-4 h-4 text-red-500" /> Produit indisponible
        </div>
        <Button variant="outline" onClick={() => setNotified(true)} disabled={notified}>
          {notified ? 'Vous serez averti ✓' : 'Me notifier dès le retour'}
        </Button>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Saisissez votre taille pour être prévenu(e) dès le réassort.
        </p>
      </div>
    );
  }

  const buttonLabel = `Ajouter — ${selectedSize} · ${priceLabel(sku)}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {sizes.map((s) => {
          const active = selectedSize === s.label;
          const chipSku = product.skus.find(
            (x) => x.sizeValueLabel === s.label || x.size === s.label
          );
          return (
            <SizeChip
              key={s.id}
              value={s.label}
              active={active}
              outOfStock={chipSku?.outOfStock}
              lowStock={typeof chipSku?.stockLevel === 'string' && chipSku.stockLevel === 'low'}
              onSelect={handleSize}
              aria-selected={active}
            >
              {s.label}
            </SizeChip>
          );
        })}
      </div>

      {lowStock && stockLeft !== undefined && !outOfStock && (
        <div className="flex items-center gap-1 px-2 py-1 rounded-lg border border-sport-amber/50 bg-sport-amber/40 dark:bg-sport-amber/20 text-sport-amber dark:text-sport-amber/400 text-xs font-medium">
          <Clock className="w-3 h-3" /> Il ne reste que {stockLeft} article{stockLeft > 1 ? 's' : ''}
        </div>
      )}

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 border rounded-xl px-2 py-1.5 bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={() => setQty((p) => Math.max(1, p - 1))}
            disabled={qty === 1}
            aria-label="Diminuer la quantité"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-300 disabled:opacity-40"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100 min-w-[20px] text-center">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((p) => p + 1)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-300"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <Button
          variant="brand"
          size="lg"
          disabled={justAddedSame}
          onClick={handleAdd}
          className="flex-1"
        >
          {justAddedSame ? <span className="animate-bump">✓ Ajouté</span> : buttonLabel}
        </Button>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
        <Truck className="w-3 h-3 shrink-0" /> Livraison offerte en magasin
      </p>
    </div>
  );
}

export function StickyAddToBar(props: AddToBasketProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-gray-950/90 backdrop-blur-md px-4 py-3 shadow-lg">
      <AddToBasket {...props} />
    </div>
  );
}
