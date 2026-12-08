import { describe, expect, it, vi } from 'vitest'
import {
  defaultSku, getProductById, loadProducts, priceLabel, selectedSku, tierColor, tierLabel,
} from '../../src/data/products'
import { shoeProduct } from '../../src/data/shoe'
import { bikeJson, mockChallengeFetch, socksJson } from '../fixtures/challenge'

const withFunctionalities = (count: number, price: number, label = 'autre') => ({
  ...socksJson,
  commercialProductNature: { id: 'x', label },
  functionalities: Array.from({ length: count }, () => ({ functionalityTitle: 't', functionalityValue: 'v' })),
  models: [{ skus: [{ skuId: 'x', channelOffers: [{ price }] }] }],
})

const loadOne = async (raw: unknown) => {
  mockChallengeFetch({ 'chaussettes.json': raw })
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  return (await loadProducts())[0]
}

describe('loadProducts', () => {
  it('returns the two remote products followed by the local shoe', async () => {
    mockChallengeFetch()
    const products = await loadProducts()
    expect(products.map((p) => [p.id, p.tier, p.complexityScore])).toEqual([
      ['300219', 'simple', 3],
      ['342976', 'technical', 18],
      ['shoe-kiprun-kd900', 'standard', 9],
    ])
  })

  it('keeps going when a remote file fails', async () => {
    mockChallengeFetch({ 'velo.json': bikeJson })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const products = await loadProducts()
    expect(products.map((p) => p.id)).toEqual(['342976', 'shoe-kiprun-kd900'])
    expect(warn).toHaveBeenCalledOnce()
  })

  it('still returns the shoe when the network is down', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect((await loadProducts()).map((p) => p.id)).toEqual(['shoe-kiprun-kd900'])
  })

  it.each([
    [5, 50, 'autre', 'simple'],
    [6, 50, 'autre', 'standard'],
    [11, 50, 'autre', 'standard'],
    [12, 50, 'autre', 'technical'],
    [4, 101, 'autre', 'standard'], // +2 price
    [2, 501, 'autre', 'standard'], // +4 price
    [2, 50, 'velo route', 'standard'], // +4 bike
    [4, 50, 'shoe', 'standard'], // +2 shoe
  ])('%i specs at %i € (%s) is %s', async (count, price, label, tier) => {
    expect((await loadOne(withFunctionalities(count, price, label))).tier).toBe(tier)
  })

  it('normalizes SKUs: price, discount, stock and defaults', async () => {
    const product = await loadOne({
      id: 42,
      models: [{ skus: [
        { skuId: 'a', channelOffers: [{ price: 75 }], previousPrice: 100 },
        { skuId: 'b', price: '12.5', availability: false },
      ] }],
    })
    expect(product.id).toBe('42')
    expect(product.brandLabel).toBe('Decathlon')
    expect(product.skus[0]).toMatchObject({ price: 75, discountRate: 25, currency: 'EUR', outOfStock: false, stockLevel: 'many' })
    expect(product.skus[1]).toMatchObject({ price: 12.5, outOfStock: true })
    expect(product.climateImpactKgCO2e.total).toBe('0')
  })
})

describe('helpers', () => {
  it('defaultSku skips sold-out SKUs and falls back to the first', async () => {
    const socks = await loadOne(socksJson)
    expect(defaultSku(socks)!.skuId).toBe('black-35/38')
    const soldOut = { ...socks, skus: socks.skus.slice(0, 3) }
    expect(defaultSku(soldOut)!.skuId).toBe('white-35/38')
  })

  it('selectedSku and getProductById find by key or return undefined', () => {
    expect(selectedSku(shoeProduct, '42')!.skuId).toBe('sku-shoe-42')
    expect(selectedSku(shoeProduct, '99')).toBeUndefined()
    expect(getProductById([shoeProduct], shoeProduct.id)).toBe(shoeProduct)
    expect(getProductById([shoeProduct], 'nope')).toBeUndefined()
  })

  it('formats prices in French', () => {
    expect(priceLabel(shoeProduct.skus[0]).replace(/\s/g, ' ')).toBe('129,99 €')
  })

  it('labels and colours every tier', () => {
    expect(['simple', 'standard', 'technical'].map((t) => tierLabel(t as never))).toEqual([
      'Page simple', 'Page enrichie', 'Page technique',
    ])
    expect(tierColor('simple')).toContain('green')
  })
})
