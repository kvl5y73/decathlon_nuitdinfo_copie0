import type { Product, ProductSku } from './types';
import { shoeProduct } from './shoe';

const RAW_BASE =
  'https://raw.githubusercontent.com/Weamix/nuit_info_2026_decathlon_smart_description/main';

/* ------------------------------------------------------------------ */
/* Normalization helpers                                              */
/* ------------------------------------------------------------------ */

const money = (n: unknown): number =>
  typeof n === 'number' ? n : n != null ? Number(n) || 0 : 0;

function pickFirstModelMedias(model: any): string[] {
  return model?.medias?.images?.product
    ?.filter((img: any) => img && img.url)
    .map((img: any) => img.url) ?? [];
}

function normalizeSku(raw: any): ProductSku {
  const price = money(raw.channelOffers?.[0]?.price ?? raw.price);
  const previousPrice = raw.previousPrice != null ? money(raw.previousPrice) : undefined;
  const discountRate = raw.discountRate ?? (previousPrice && price > 0 ? Math.round(((previousPrice - price) / previousPrice) * 100) : undefined);
  const sizeGroups: ProductSku['sizeGroups'] = Array.isArray(raw.sizeGroups)
    ? raw.sizeGroups.map((g: any) => ({
        id: g.id,
        label: g.label,
        sizeGroupItems: (g.sizeGroupItems ?? []).map((it: any) => ({
          id: it.id,
          label: it.label,
          order: it.order,
        })),
      }))
    : [];

  return {
    skuId: raw.skuId,
    skuCode: raw.skuCode,
    size: raw.size ?? raw.sizeGridValue ?? '',
    sizeValueLabel: raw.sizeValueLabel ?? raw.size ?? '',
    sizeGroups,
    itemQuantity: raw.itemQuantity,
    price,
    previousPrice,
    discountRate,
    currency: raw.currency ?? 'EUR',
    outOfStock: raw.outOfStock === true || raw.availability === false,
    onlineAvailability: raw.onlineAvailability ?? raw.availableOnline ?? true,
    sellableOnline: raw.sellableOnline ?? true,
    availableInStores: raw.availableInStores,
    weight: raw.weight,
    gtins: Array.isArray(raw.gtins) ? raw.gtins : [],
    stockLevel: raw.outOfStock === true || raw.onlineAvailability === false ? 0 : 'many',
  };
}

function normalizeProduct(raw: any): Product {
  const models: any[] = Array.isArray(raw.models) ? raw.models : [];
  const firstModel = models[0];
  const images = pickFirstModelMedias(firstModel);
  const skus = models.flatMap((m: any) =>
    Array.isArray(m.skus) ? m.skus.map(normalizeSku) : []
  );

  /* ---- complexity score → tier ---- */
  let score = 0;
  const functionalityCount = Array.isArray(raw.functionalities) ? raw.functionalities.length : 0;
  score += functionalityCount; // number of specs / functional blocks
  const price = skus[0]?.price ?? 0;
  score += price > 500 ? 4 : price > 100 ? 2 : 0;
  const catLabel = raw.commercialProductNature?.label?.toLowerCase() ?? '';
  if (catLabel.includes('velo') || catLabel.includes('bike')) score += 4;
  else if (catLabel.includes('chauss') || catLabel.includes('shoe')) score += 2;

  let tier: Product['tier'] = 'simple';
  if (score >= 12) tier = 'technical';
  else if (score >= 6) tier = 'standard';

  return {
    id: raw.supermodelId ?? String(raw.id),
    brandId: raw.brandId ?? '',
    brandLabel: raw.brandLabel ?? 'Decathlon',
    brandLogoUrl: raw.brandLogoUrl ?? '',
    catchline: raw.catchline ?? '',
    description: raw.description ?? '',
    designedFor: raw.designedFor ?? '',
    functionalities: Array.isArray(raw.functionalities) ? raw.functionalities : [],
    guarantee: raw.guarantee ?? '',
    communicationWeight: raw.communicationWeight ?? '',
    climateImpactKgCO2e: {
      total: String(raw.climateImpactKgCO2e?.total ?? '0'),
      production: String(raw.climateImpactKgCO2e?.production ?? '0'),
      transport: String(raw.climateImpactKgCO2e?.transport ?? '0'),
      use: String(raw.climateImpactKgCO2e?.use ?? '0'),
      endOfLife: String(raw.climateImpactKgCO2e?.endOfLife ?? '0'),
    },
    categoryNature: raw.commercialProductNature ?? { id: '', label: 'autre' },
    categoryNames: Array.isArray(raw.categoriesNames) ? raw.categoriesNames : [],
    categoryTriggers: Array.isArray(raw.categoryLocationTriggers) ? raw.categoryLocationTriggers : [],
    images: images.length ? images : [raw.brandLogoUrl],
    model3d: raw.model3d,
    skus,
    tier,
    complexityScore: score,
  };
}

/* ------------------------------------------------------------------ */
/* Loader                                                             */
/* ------------------------------------------------------------------ */

const CHALLENGE_FILES = ['chaussettes.json', 'velo.json'] as const;

export async function loadProducts(): Promise<Product[]> {
  const products: Product[] = [];

  for (const file of CHALLENGE_FILES) {
    try {
      const res = await fetch(`${RAW_BASE}/${file}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      products.push(normalizeProduct(raw));
    } catch (err) {
      console.warn(`[products] failed to load ${file}:`, err);
    }
  }

  /* 3rd product — shoe, authored locally (see src/data/shoe.ts) */
  products.push(shoeProduct);

  if (products.length === 0) {
    throw new Error('No products could be loaded');
  }

  return products;
}

export function getProductById(products: Product[], id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

/* ------------------------------------------------------------------ */
/* Derived helpers                                                    */
/* ------------------------------------------------------------------ */

export function selectedSku(product: Product, size: string): ProductSku | undefined {
  return product.skus.find((s) => s.sizeValueLabel === size || s.size === size);
}

export function defaultSku(product: Product): ProductSku | undefined {
  return product.skus.find((s) => !s.outOfStock && s.sellableOnline) ?? product.skus[0];
}

export function priceLabel(sku: ProductSku): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: sku.currency,
  }).format(sku.price);
}

export function tierLabel(tier: Product['tier']): string {
  return {
    simple: 'Page simple',
    standard: 'Page enrichie',
    technical: 'Page technique',
  }[tier];
}

export function tierColor(tier: Product['tier']): string {
  return { simple: 'text-sport-green', standard: 'text-sport-amber', technical: 'text-brand-600 dark:text-brand-400' }[tier];
}
