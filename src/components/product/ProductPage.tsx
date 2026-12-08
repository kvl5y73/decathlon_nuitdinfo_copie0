import { useState, useEffect } from 'react';
import { useBasket } from '../../store/basketContext';
import { useApp } from '../../store/appContext';
import { ProductHeader } from './ProductHeader';
import { AddToBasket, StickyAddToBar } from '../basket/AddToBasket';
import { Viewer360 } from './Viewer360';
import { Gauge, CushioningGauge } from './Gauge';
import { SpecTable } from './SpecTable';
import { SizeFinder } from './SizeFinder';
import { SizeGuide, FOOT_TO_EU } from './SizeGuide';
import { CompleteKit } from './CompleteKit';
import { Repairability } from './Repairability';
import { ScenarioCards } from './ScenarioCards';
import { AiToggle } from './AiToggle';
import { Listen } from './Listen';
import { A11yToolbar } from './A11yToolbar';
import { setBasketIconRect } from '../../store/flyToStore';
import { type Product } from '../../data/types';
import { priceLabel, defaultSku } from '../../data/products';
import { Button } from '../ui/Button';

interface ProductPageProps {
  product: Product;
}

const SHORT_SUMMARY = (p: Product) => p.designedFor || p.catchline;

export function ProductPage({ product }: ProductPageProps) {
  const { addItem } = useBasket();
  const { state: appState } = useApp();
  const [sku, setSku] = useState(() => defaultSku(product));
  const [pack, setPack] = useState<'1' | '3' | '5'>('3');

  useEffect(() => {
    setSku(defaultSku(product));
    setPack('3');
  }, [product.id]);

  useEffect(() => {
    const b = document.querySelector('[aria-label^="Panier"]');
    if (b) setBasketIconRect(b.getBoundingClientRect());
    const ro = new ResizeObserver(() => {
      const b2 = document.querySelector('[aria-label^="Panier"]');
      if (b2) setBasketIconRect(b2.getBoundingClientRect());
    });
    if (b) ro.observe(b);
    return () => ro.disconnect();
  }, []);

  const isMobile = window.innerWidth < 768;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12 lg:px-6 [--font-size-scale:var(--font-size-scale,1)]">
      <nav className="flex items-center gap-2 mb-2 text-xs" aria-label="Fil d'Ariane">
        <span className="text-gray-400">Accueil</span>
        <span className="text-gray-400 mx-1">/</span>
        <span className="text-brand-600 dark:text-brand-400 font-medium">{product.categoryNature.label}</span>
      </nav>
      <ProductHeader
        product={{
          brandLabel: product.brandLabel,
          brandLogoUrl: product.brandLogoUrl,
          catchline: product.catchline,
          tier: product.tier,
          complexityScore: product.complexityScore,
        }}
        price={priceLabel(sku!)}
        previousPrice={sku?.previousPrice ? priceLabel({ ...sku, price: sku.previousPrice }) : undefined}
        discountRate={sku?.discountRate}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <main className="lg:col-span-8">
          {product.tier === 'simple' ? (
            <SimpleTemplate product={product} sku={sku!} pack={pack} setPack={setPack} setSku={setSku} addItem={addItem} />
          ) : product.tier === 'standard' ? (
            <StandardTemplate product={product} sku={sku!} setSku={setSku} />
          ) : (
            <TechnicalTemplate product={product} sku={sku!} />
          )}
        </main>
        <aside className="lg:col-span-4 space-y-8">
          <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 p-5 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-3">Ajouter au panier</h3>
            <AddToBasket product={product} sku={sku!} image={product.images[0]} />
          </section>
          {!appState.readingMode && (
            <>
              <CompleteKit
                title="Complétez votre kit"
                subtitle="Choisi pour ce produit"
                accessories={product.accessories ?? []}
                addAll={() => {
                  for (const a of product.accessories ?? []) {
                    addItem(
                      { id: a.id, skus: [], catchline: a.name } as any,
                      a.skuId ?? a.id,
                      'TU',
                      a.name,
                      a.price,
                      a.image
                    );
                  }
                }}
                added={false}
              />
              <Repairability
                score={product.id.startsWith('shoe') ? 6 : product.id.startsWith('3') || product.id === '342976' ? 8 : 5}
                label={
                  product.categoryNature.label.includes('velo')
                    ? 'Cadre à vie, pièces 2 ans, réparable en atelier Decathlon.'
                    : product.categoryNature.label.includes('chauss')
                      ? 'Semelle ressemelable selon modèle. Prolongez la vie de vos chaussures.'
                      : 'Entretien facile, lavable en machine.'
                }
                workshop={
                  product.tier === 'technical'
                    ? { available: true, store: 'Decathlon Paris Nation', distance: '2,4 km' }
                    : undefined
                }
              />
              <ScenarioCards
                scenarios={
                  product.categoryNature.label.includes('velo')
                    ? [
                        { title: 'Balade route', description: 'Géométrie confortable pour les sorties de 20 à 60 km.', distance: 'Route & gravel' },
                        { title: 'Week-end gravel', description: 'Pneus 45 mm et inserts sacoches pour les chemins.', distance: 'Chemins & sentiers' },
                        { title: 'Bikepacking', description: 'Porte-bagages compatible et éclairage inclus.', distance: 'Itinérance' },
                      ]
                    : product.categoryNature.label.includes('chauss')
                      ? [
                          { title: 'Footing route', description: 'Amorti K-DENS sur bitume, drop 8 mm pour une foulée naturelle.', distance: 'Route' },
                          { title: 'Sortie trail', description: 'Semelle accrocheuse sur chemins et forêts.', distance: 'Chemin & forêt' },
                          { title: 'Fractionné', description: 'Légèreté et réactivité pour les séances rapides.', distance: 'Piste & route' },
                        ]
                      : [
                          { title: 'Match tennis', description: 'Bouclette sous le pied pour le confort sur terre battue.', distance: 'Terrain dur' },
                          { title: 'Entraînement', description: 'Lot de 3 paires pour tourner au quotidien.', distance: 'Tous terrains' },
                          { title: 'Compétition', description: 'Maintien du pied et résistance à l’abrasion.', distance: 'Match' },
                        ]
                }
              />
            </>
          )}
          <AiToggle product={product} />
        </aside>
      </div>

      {!appState.readingMode && (
        <section className="mt-12">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">Le produit en détail</h2>
          <div className="prose prose-sm max-w-none text-gray-700 dark:text-gray-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: product.description }} />
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            Conçu pour : {product.designedFor}
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {product.functionalities.slice(0, 6).map((f, i) => (
              <div key={i} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 p-4">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">{f.functionalityTitle}</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{f.functionalityValue}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* A11y toolbar + listen at bottom of primary content */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 dark:border-gray-800 pt-6">
        <A11yToolbar />
        <div className="flex items-center gap-2">
          <Listen text={SHORT_SUMMARY(product)} />
        </div>
      </div>

      {/* Sticky add-to-basket bar on mobile */}
      {isMobile && product.tier !== 'simple' && (
        <StickyAddToBar product={product} sku={sku!} image={product.images[0]} />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Simple template — socks: big photo, price, pack, sizes, benefits */
/* ---------------------------------------------------------------- */
function SimpleTemplate({
  product,
  sku,
  pack,
  setPack,
  setSku,
  addItem,
}: {
  product: Product;
  sku: import('../../data/types').ProductSku;
  pack: '1' | '3' | '5';
  setPack: (p: '1' | '3' | '5') => void;
  setSku: (s: import('../../data/types').ProductSku) => void;
  addItem: (
    product: Product,
    skuId: string,
    size: string,
    name: string,
    price: number,
    image: string,
    qty?: number
  ) => void;
}) {
  const perPair = sku.price / (sku.itemQuantity ?? 1);
  const packPrices: Record<'1' | '3' | '5', { total: number; perPair: number }> = {
    '1': { total: Math.round(perPair * 1.25 * 100) / 100, perPair: Math.round(perPair * 1.25 * 100) / 100 },
    '3': { total: Math.round(perPair * 3 * 100) / 100, perPair },
    '5': { total: Math.round(perPair * 5 * 0.9 * 100) / 100, perPair: Math.round(perPair * 5 * 0.9 * 100) / 500 },
  };
  const selectedPack = packPrices[pack];
  const [chosenSize, setChosenSize] = useState<string>(
    sku.sizeGroups[0]?.sizeGroupItems[0]?.label ?? sku.sizeValueLabel
  );
  const [footCm, setFootCm] = useState('');

  const rangeForSize = (eu: string): string | undefined =>
    product.skus.find((s) => {
      const m = String(s.size).match(/(\d+)\s*\/\s*(\d+)/);
      if (!m) return false;
      const lo = parseInt(m[1], 10);
      const hi = parseInt(m[2], 10);
      const n = parseInt(eu, 10);
      return n >= lo && n <= hi;
    })?.sizeValueLabel;

  return (
    <section className="space-y-6">
      <div className="flex flex-col items-center">
        <div className="w-full max-w-md aspect-square rounded-[24px] border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-hidden shadow-sm relative">
          <img
            className="product-fly-source w-full h-full object-cover"
            src={product.images[0]}
            alt={product.catchline}
          />
          <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-white/60 bg-white/80 backdrop-blur text-[10px] font-bold text-gray-700">
            Pack {pack} paires
          </span>
        </div>
      </div>
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2">
        <span className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          {selectedPack.total.toFixed(2)} €
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {selectedPack.perPair.toFixed(2)} € la paire · {pack === '3' ? 'Prix réduit' : ''}
        </span>
      </div>
      <div className="space-y-3">
        <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
          Pointure
        </label>
        <div className="flex flex-wrap gap-2">
          {[35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46].map((size) => {
            const active = chosenSize === String(size);
            const match = product.skus.find((s) => {
              const m = String(s.size).match(/(\d+)\s*\/\s*(\d+)/);
              if (!m) return false;
              const lo = parseInt(m[1], 10);
              const hi = parseInt(m[2], 10);
              return size >= lo && size <= hi;
            });
            return (
              <button
                key={size}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!match}
                className={`w-10 h-10 rounded-xl border flex items-center justify-center text-sm font-medium transition-colors ${
                  active
                    ? 'bg-brand-500 border-brand-500 text-white shadow-sm'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
                onClick={() => {
                  setChosenSize(String(size));
                  if (match) setSku(match);
                }}
              >
                {size}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Guide pointure (cm)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.1"
                placeholder="26,5"
                value={footCm}
                onChange={(e) => setFootCm(e.target.value.replace(',', '.'))}
                className="flex-1 max-w-[150px] rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const f = parseFloat(footCm);
                  if (!f) return;
                  const eu = FOOT_TO_EU.find((r) => f >= r.min && f <= r.max)?.eu;
                  if (eu) setChosenSize(String(eu));
                }}
              >
                Voir ma taille
              </Button>
            </div>
            {chosenSize && rangeForSize(chosenSize) && (
              <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">
                EU {chosenSize} → pointure {rangeForSize(chosenSize)}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Lot</label>
          {['1', '3', '5'].map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={pack === p}
              onClick={() => setPack(p as '1' | '3' | '5')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                pack === p
                  ? 'bg-brand-500 border-brand-500 text-white shadow-sm'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {p} paires
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { title: 'Confort', text: 'Bouclette sous le pied et le talon', icon: '☁' },
          { title: 'Coton', text: 'Majorité de coton pour la douceur', icon: '🌱' },
          { title: 'Résistance', text: 'Renfort orteils et talon', icon: '🛡' },
        ].map((b, i) => (
          <div key={i} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 p-4 flex flex-col items-center gap-2">
            <span className="text-2xl">{b.icon}</span>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{b.title}</h4>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 text-center leading-tight">{b.text}</p>
          </div>
        ))}
      </div>
      <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
        <Button
          variant="brand"
          size="lg"
          onClick={() => {
            addItem(product, sku.skuId, sku.sizeValueLabel, product.catchline, sku.price, product.images[0], pack === '3' ? 3 : pack === '5' ? 5 : 1);
          }}
          className="w-full"
        >
          {`Ajouter au panier — Pack ${pack}`}
        </Button>
        <p className="text-[10px] text-gray-500 dark:text-gray-400 text-center mt-2">
          Livraison en point relais offerte
        </p>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Standard template — shoe: 360 hero, size guide, gauges           */
/* ---------------------------------------------------------------- */
function StandardTemplate({ product, sku, setSku }: { product: Product; sku: import('../../data/types').ProductSku; setSku: (s: import('../../data/types').ProductSku) => void }) {
  const cushioning = (product.specs?.Amorti ?? '').includes('Élevé') ? 'Élevé' : 'Moyen';
  const dropMm = parseInt((product.specs?.Drop ?? '8 mm').replace(/\D/g, ''), 10) || 8;

  return (
    <section className="space-y-6">
      <Viewer360 model3d={product.model3d} images={product.images} alt="Chaussure de running Kiprun KD900" />
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-gray-400 mb-1">Usage & terrain</p>
          <div className="flex flex-wrap gap-2">
            {(['Route', 'Chemin', 'Forêt'] as const).map((t) => (
              <span key={t} className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-1.5 text-xs text-gray-700 dark:text-gray-300">
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="flex justify-end">
          <SizeGuide onSelect={(eu) => {
            const s = product.skus.find((x) => x.sizeValueLabel === eu);
            if (s) setSku(s);
          }} />
        </div>
      </div>
      <div className="flex gap-4">
        <Gauge value={dropMm} max={12} label="Drop" unit=" mm" />
        <CushioningGauge level={cushioning as any} />
      </div>
      <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
        <AddToBasket product={product} sku={sku} image={product.images[0]} />
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Technical template — bike: sticky gallery, tabs, size finder     */
/* ---------------------------------------------------------------- */
function TechnicalTemplate({ product, sku }: { product: Product; sku: import('../../data/types').ProductSku }) {
  const [tab, setTab] = useState<'geo' | 'groupset' | 'wheels' | 'weight'>('geo');

  const tabs: { id: 'geo' | 'groupset' | 'wheels' | 'weight'; label: string }[] = [
    { id: 'geo', label: 'Géométrie' },
    { id: 'groupset', label: 'Transmission' },
    { id: 'wheels', label: 'Roues' },
    { id: 'weight', label: 'Poids' },
  ];

  return (
    <section className="space-y-6">
      <div className="w-full rounded-[20px] border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-hidden shadow-sm aspect-video relative mb-6">
        <img className="product-fly-source w-full h-full object-cover" src={product.images[0]} alt={product.catchline} />
        <div className="absolute bottom-2 left-2 flex gap-2">
          {[0, 1, 2].map((i) => (
            <img key={i} src={product.images[i] ?? product.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover border border-white opacity-80 hover:opacity-100 cursor-pointer" />
          ))}
        </div>
      </div>

      <div className="lg:pl-2">
        <div className="flex gap-1 mb-6 border-b-2 border-gray-200 dark:border-gray-700 pb-3 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                tab === t.id ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="space-y-4">
          {tab === 'geo' && (
            <SpecTable
              title="Géométrie du cadre (taille M)"
              rows={[
                ['Taille de cadre', 'M'],
                ['Longueur du tube de selle', '450 mm'],
                ['Angle de tube de selle', '73,5°'],
                ['Angle de direction', '71,5°'],
                ['Empattement', '1 010 mm'],
                ['Hauteur de boîtier', '70 mm'],
              ]}
            />
          )}
          {tab === 'groupset' && (
            <SpecTable
              title="Transmission SRAM Apex 1×12"
              rows={[
                ['Shifter', 'SRAM Apex 1x12'],
                ['Pédalier', 'SRAM Apex 1 D1 DUB WIDE 40T'],
                ['Dérailleur arrière', 'SRAM Apex 12 XPLR D1'],
                ['Cassette', 'SRAM APEX XPLR PG-1231 - 11/44T'],
                ['Chaîne', 'SRAM APEX D1 12S'],
              ]}
            />
          )}
          {tab === 'wheels' && (
            <SpecTable
              title="Roues"
              rows={[
                ['Jantes', 'Aluminium 6069, interne 27 mm'],
                ['Rayons', '28'],
                ['Moyeux', 'Centerlock'],
                ['Pneus', 'Hutchinson Touareg 45 × 700 mm'],
                ['Poids des roues', '1 877 g'],
              ]}
            />
          )}
          {tab === 'weight' && (
            <SpecTable
              title="Poids par taille"
              rows={[
                ['XS', '10,50 kg'],
                ['S', '10,70 kg'],
                ['M', '10,88 kg'],
                ['L', '10,95 kg'],
                ['XL', '10,98 kg'],
                ['Charge max', '110 kg'],
              ]}
            />
          )}
        </div>

        <SizeFinder
          bikeSizes={[
            { size: 'XS', cm: '154–165 cm' },
            { size: 'S', cm: '165–173 cm' },
            { size: 'M', cm: '173–180 cm' },
            { size: 'L', cm: '180–188 cm' },
            { size: 'XL', cm: '188–200 cm' },
          ]}
        />
      </div>

      <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
        <AddToBasket product={product} sku={sku} image={product.images[0]} />
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 p-4 shadow-sm">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">Comparer avec un modèle proche</h4>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
          Comparateur disponible : GRVL CF (carbone) — +
        </p>
        <Button variant="outline" size="sm" disabled>
          Ajouter GRVL CF au comparateur
        </Button>
      </div>
    </section>
  );
}
