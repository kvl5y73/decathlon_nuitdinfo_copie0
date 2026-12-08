export interface SizeGroupItem {
  id: number | string;
  label: string;
  order: number;
}

export interface SizeGroup {
  id: number | string;
  label: string; // "taille" | "taille de chaussure"
  sizeGroupItems: SizeGroupItem[];
}

export interface ProductSku {
  skuId: string;
  skuCode: string;
  size: string;
  sizeValueLabel: string;
  sizeGroups: SizeGroup[];
  price: number;
  previousPrice?: number;
  discountRate?: number;
  currency: string;
  outOfStock: boolean;
  onlineAvailability: boolean;
  sellableOnline: boolean;
  availableInStores?: string[];
  weight?: { value: number; unitText: string };
  itemQuantity?: number; // units in the pack (socks: 3 pairs)
  gtins: string[];
  /* derived at normalization time */
  stockLevel?: number | 'low' | 'many'; // "many" | "low" | number of units hint
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  useCase: string; // e.g. "route", "trail", "commute", "gravel"
  verified: boolean;
}

export interface ProductAccessory {
  id: string;
  name: string;
  price: number;
  image: string;
  reason: string; // why it fits this product
  skuId?: string;
}

export interface Product {
  id: string;
  brandId: string;
  brandLabel: string;
  brandLogoUrl: string;
  catchline: string;
  description: string; // HTML
  designedFor: string;
  functionalities: { functionalityTitle: string; functionalityValue: string }[];
  guarantee: string;
  communicationWeight: string;
  climateImpactKgCO2e: {
    total: string;
    production: string;
    transport: string;
    use: string;
    endOfLife: string;
  };
  categoryNature: { id: string; label: string }; // commercialProductNature
  categoryNames: string[][];
  categoryTriggers: string[];
  images: string[]; // main gallery (first model medias)
  images360?: string[]; // 360° frames (shoe)
  model3d?: string;
  skus: ProductSku[];
  specs?: Record<string, string>; // normalized key specs
  reviews?: ProductReview[];
  accessories?: ProductAccessory[];
  /* computed */
  tier: 'simple' | 'standard' | 'technical';
  complexityScore: number;
}

export interface CartItem {
  productId: string;
  skuId: string;
  size: string;
  qty: number;
  name: string;
  price: number;
  image: string;
}
