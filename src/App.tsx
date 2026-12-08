import { useState, useEffect, useCallback } from 'react';
import { ProductPage } from './components/product/ProductPage';
import { BasketProvider } from './store/basketContext';
import { AppProvider } from './store/appContext';
import { ToastProvider } from './store/toastContext';
import { ToastContainer } from './components/basket/Toast';
import { Navbar } from './components/layout/Navbar';
import { loadProducts } from './data/products';

export function App() {
  type Product = Awaited<ReturnType<typeof loadProducts>> extends (infer P)[] ? P : never;
  const [products, setProducts] = useState<Product[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectProduct = useCallback((id: string) => {
    setActiveId(id);
    try {
      history.pushState(null, '', `?product=${id}`);
    } catch {}
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadProducts()
      .then((list) => {
        if (cancelled) return;
        setProducts(list);
        const url = new URL(window.location.href);
        const id = url.searchParams.get('product') || list[0]?.id;
        setActiveId(id || '');
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const product = products.find((p) => p.id === activeId);

  const selectorItems = products.map((p) => ({
    id: p.id,
    name: p.catchline.split('\n')[0].slice(0, 60) || `${p.brandLabel} produit`,
    tier: p.tier,
    tierColor: p.complexityScore,
  }));

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="w-8 h-8 animate-spin text-brand-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-gray-600 dark:text-gray-400">Chargement des fiches produits…</p>
        </div>
      </div>
    );
  }

  if (error || !products.length || !product) {
    return (
      <div className="flex h-screen flex-col items-center justify-center text-center p-6">
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          {error || 'Produit introuvable'}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{error ?? ''}</p>
        <button
          type="button"
          onClick={() => {
            window.location.reload();
          }}
          className="rounded-xl px-4 py-2 border border-brand-500 text-brand-600 dark:text-brand-400 font-medium hover:bg-brand-50 dark:hover:bg-brand-900/20"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <BasketProvider>
      <AppProvider>
        <ToastProvider>
          <ToastContainer />
          <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
            <Navbar products={selectorItems} activeId={activeId} onSelect={selectProduct} />
            <ProductPage product={product} />
          </div>
        </ToastProvider>
      </AppProvider>
    </BasketProvider>
  );
}
