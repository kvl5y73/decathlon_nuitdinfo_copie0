/*
 * 3rd product — running / trail shoe, authored in the same schema shape as the
 * challenge JSONs (chaussettes.json / velo.json). Images + 360° frames are
 * rendered client-side (see components/product/Viewer360.tsx) so nothing
 * depends on external image assets.
 */
import type { Product } from './types';

const SHOE_ID = 'shoe-kiprun-kd900';

const SHOE_IMAGES = [
  'https://contents.mediadecathlon.com/p1802384/k$4d2a6731c747788242c00f7a3e7e7cf1/picture.jpg',
];

export const shoeProduct: Product = {
  id: SHOE_ID,
  brandId: '2127',
  brandLabel: 'KIPRUN',
  brandLogoUrl:
    'https://contents.mediadecathlon.com/b2127/k$bccc04b079dfd91ba4b41c8c01d03ee0/picture.jpg',
  catchline:
    "La chaussure de running et trail qui amortit chaque foulée, de la route aux chemins.",
  description:
    '<p>Conçue pour les coureurs réguliers qui veulent une seule paire pour la route et les chemins tracés. Amorti dynamique, drop 8 mm et semelle accrocheuse sur terrain meuble.</p>',
  designedFor:
    'Le coureur régulier (1 à 3 sorties par semaine) cherchant polyvalence route/chemin et confort sur la durée.',
  functionalities: [
    {
      functionalityTitle: 'AMORTI K-DENS',
      functionalityValue: "Mousse EVA injectée qui absorbe les chocs sur bitume et chemins tout en restant dynamique pour relancer.",
    },
    {
      functionalityTitle: 'ADHÉRENCE TRAIL LÉGER',
      functionalityValue: 'Semelle extérieure avec crampons 4 mm conçus pour la route, les chemins secs et les sous-bois.',
    },
    {
      functionalityTitle: 'DROP 8 MM',
      functionalityValue: "Un drop de 8 mm qui favorise une foulée naturelle, intermédiaire entre drop 0 (minimaliste) et drop 12 (amorti maximal).",
    },
  ],
  guarantee: '2',
  communicationWeight: '0.62 kg (pointure 42)',
  climateImpactKgCO2e: {
    total: '13.2',
    production: '9.4',
    transport: '1.8',
    use: '1.5',
    endOfLife: '0.5',
  },
  categoryNature: { id: 'shoe', label: 'chaussure de running' },
  categoryNames: [
    ['Tous les sports'],
    ['Tous les sports', 'Running'],
    ['Tous les sports', 'Running', 'Chaussures de running'],
    ['Tous les sports', 'Trail'],
    ['Tous les sports', 'Trail', 'Chaussures de trail'],
  ],
  categoryTriggers: [
    'Tous les sports', 'Running', 'Chaussures de running', 'Trail', 'Chaussures de trail',
  ],
  images: SHOE_IMAGES,
  model3d: '/models/sock.glb',
  images360: [], // filled at runtime by Viewer360 (rendered frames)
  skus: [
    {
      skuId: 'sku-shoe-36',
      skuCode: '8765432',
      size: '36',
      sizeValueLabel: '36',
      sizeGroups: [
        {
          id: 42,
          label: 'taille de chaussure',
          sizeGroupItems: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46].map((l, i) => ({
            id: l,
            label: String(l),
            order: 1000 + i * 100,
          })),
        },
      ],
      price: 129.99,
      previousPrice: 149.99,
      discountRate: 13,
      currency: 'EUR',
      outOfStock: false,
      onlineAvailability: true,
      sellableOnline: true,
      stockLevel: 'many',
      weight: { value: 0.295, unitText: 'kg' },
      gtins: ['3608399900101'],
    },
    {
      skuId: 'sku-shoe-39',
      skuCode: '8765433',
      size: '39',
      sizeValueLabel: '39',
      sizeGroups: [
        {
          id: 42,
          label: 'taille de chaussure',
          sizeGroupItems: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46].map((l, i) => ({
            id: l,
            label: String(l),
            order: 1000 + i * 100,
          })),
        },
      ],
      price: 129.99,
      previousPrice: 149.99,
      discountRate: 13,
      currency: 'EUR',
      outOfStock: false,
      onlineAvailability: true,
      sellableOnline: true,
      stockLevel: 'many',
      weight: { value: 0.305, unitText: 'kg' },
      gtins: ['3608399900118'],
    },
    {
      skuId: 'sku-shoe-42',
      skuCode: '8765434',
      size: '42',
      sizeValueLabel: '42',
      sizeGroups: [
        {
          id: 42,
          label: 'taille de chaussure',
          sizeGroupItems: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46].map((l, i) => ({
            id: l,
            label: String(l),
            order: 1000 + i * 100,
          })),
        },
      ],
      price: 129.99,
      previousPrice: 149.99,
      discountRate: 13,
      currency: 'EUR',
      outOfStock: false,
      onlineAvailability: true,
      sellableOnline: true,
      stockLevel: 'low', // Only a few left
      availableInStores: ['00498', '00072'],
      weight: { value: 0.31, unitText: 'kg' },
      gtins: ['3608399900125'],
    },
    {
      skuId: 'sku-shoe-45',
      skuCode: '8765435',
      size: '45',
      sizeValueLabel: '45',
      sizeGroups: [
        {
          id: 42,
          label: 'taille de chaussure',
          sizeGroupItems: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46].map((l, i) => ({
            id: l,
            label: String(l),
            order: 1000 + i * 100,
          })),
        },
      ],
      price: 129.99,
      previousPrice: 149.99,
      discountRate: 13,
      currency: 'EUR',
      outOfStock: true,
      onlineAvailability: false,
      sellableOnline: true,
      stockLevel: 0,
      weight: { value: 0.32, unitText: 'kg' },
      gtins: ['3608399900132'],
    },
  ],
  specs: {
    Drop: '8 mm',
    Poids: '310 g (pointure 42)',
    Amorti: 'Élevé — mousse K-DENS',
    Terrain: 'Route, chemin, forêt',
    Usage: 'Running & trail débutant à confirmé',
  },
  reviews: [
    {
      id: 'r1',
      author: 'Marc L.',
      rating: 5,
      date: '2026-10-12',
      title: 'Parfait pour mes sorties route',
      body: "L'amorti est vraiment présent sans être mou. Je les utilise sur route et chemins, top.",
      useCase: 'route',
      verified: true,
    },
    {
      id: 'r2',
      author: 'Sophie R.',
      rating: 4,
      date: '2026-09-28',
      title: 'Confortables sur chemin',
      body: 'Bonne accroche en forêt même sur terrain légèrement humide. Taille normale.',
      useCase: 'trail',
      verified: true,
    },
    {
      id: 'r3',
      author: 'Thomas G.',
      rating: 3,
      date: '2026-09-05',
      title: 'Un peu lourdes',
      body: 'Confort OK mais je les trouve un peu lourdes pour du fractionné rapide.',
      useCase: 'route',
      verified: true,
    },
    {
      id: 'r4',
      author: 'Julie M.',
      rating: 5,
      date: '2026-10-01',
      title: 'Idéale pour commencer le trail',
      body: "Première paire de trail, rien à redire sur le maintien et l'accroche.",
      useCase: 'trail',
      verified: true,
    },
  ],
  accessories: [
    {
      id: 'acc-socks',
      name: 'Chaussettes de running Artengo RS 100 (lot de 3)',
      price: 9.99,
      image:
        'https://contents.mediadecathlon.com/p1789916/k$72113458523d23bcc008f6c2f662d1d0/picture.jpg',
      reason: 'La paire idéale avec vos nouvelles chaussures',
    },
    {
      id: 'acc-bottle',
      name: 'Gourde souple 500 ml',
      price: 7.99,
      image: 'https://contents.mediadecathlon.com/p1802384/k$4d2a6731c747788242c00f7a3e7e7cf1/picture.jpg',
      reason: 'Pour vous hydrater sur chaque sortie',
    },
  ],
  tier: 'standard',
  complexityScore: 9,
};
