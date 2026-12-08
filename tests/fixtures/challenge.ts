/*
 * Small synthetic stand-ins for the remote challenge files (chaussettes.json and
 * velo.json): same shape and same ids, invented content.
 */
import { vi } from 'vitest'

const sockSizes = ['35/38', '39/42', '43/46']

const sockModel = (prefix: string, price: number, outOfStock: boolean) => ({
  medias: { images: { product: [{ url: `https://img.test/${prefix}.jpg` }] } },
  skus: sockSizes.map((size) => ({
    skuId: `${prefix}-${size}`,
    skuCode: `${prefix}-${size}`,
    size,
    sizeValueLabel: size,
    itemQuantity: 3,
    channelOffers: [{ price }],
    outOfStock,
    sizeGroups: [{ id: 1, label: 'taille', sizeGroupItems: [{ id: size, label: size, order: 1 }] }],
  })),
})

export const socksJson = {
  supermodelId: '300219',
  brandLabel: 'ARTENGO',
  catchline: 'Chaussettes de tennis',
  description: '<p>Chaussettes en coton.</p>',
  designedFor: 'Débuter le tennis.',
  commercialProductNature: { id: '1', label: 'chaussettes' },
  functionalities: [{ functionalityTitle: 'CONFORT', functionalityValue: 'Bouclette.' }],
  // As in the real data: the first colour is sold out, the second is in stock.
  models: [sockModel('white', 3, true), sockModel('black', 3.79, false)],
}

export const bikeJson = {
  supermodelId: '342976',
  brandLabel: 'VAN RYSEL',
  catchline: 'Vélo gravel GRVL AF',
  description: '<p>Un vélo gravel.</p>',
  designedFor: 'Rouler hors des sentiers.',
  commercialProductNature: { id: '2', label: 'gravel' },
  functionalities: Array.from({ length: 14 }, (_, i) => ({
    functionalityTitle: `SPEC ${i + 1}`,
    functionalityValue: `Valeur ${i + 1}`,
  })),
  models: [
    {
      medias: { images: { product: [{ url: 'https://img.test/bike.jpg' }] } },
      skus: ['XS', 'S', 'M', 'L', 'XL'].map((size) => ({
        skuId: `bike-${size}`,
        skuCode: `bike-${size}`,
        size,
        sizeValueLabel: size,
        channelOffers: [{ price: 1149.99 }],
        sizeGroups: [{ id: 2, label: 'taille', sizeGroupItems: [{ id: size, label: size, order: 1 }] }],
      })),
    },
  ],
}

export function mockChallengeFetch(files: Record<string, unknown> = { 'chaussettes.json': socksJson, 'velo.json': bikeJson }) {
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const url = String(input)
    const name = Object.keys(files).find((file) => url.endsWith(`/${file}`))
    return name
      ? new Response(JSON.stringify(files[name]), { status: 200 })
      : new Response('not found', { status: 404 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
