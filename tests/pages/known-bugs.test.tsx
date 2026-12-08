/*
 * Defects found in the app. Each test asserts the CORRECT behaviour and is marked
 * `it.fails`, so the suite stays green while the bug exists. When you fix one,
 * Vitest reports it as failing: change `bug(` to `it(`.
 *
 * Run with SHOW_BUGS=1 to see the actual failure messages.
 */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { App } from '../../src/App'
import { AddToBasket } from '../../src/components/basket/AddToBasket'
import { SizeFinder } from '../../src/components/product/SizeFinder'
import { shoeProduct } from '../../src/data/shoe'
import { mockChallengeFetch, socksJson } from '../fixtures/challenge'
import { basketItems, IDS, openPage, renderWithProviders } from '../helpers'

const bug = process.env.SHOW_BUGS ? it : it.fails

describe('known bugs', () => {
  bug('B1 bike size finder gives a short rider a small frame', async () => {
    const user = userEvent.setup()
    renderWithProviders(<SizeFinder bikeSizes={['XS', 'S', 'M', 'L', 'XL'].map((size) => ({ size, cm: '' }))} />)
    const [height, inseam] = screen.getAllByRole('spinbutton')
    await user.type(height, '155')
    await user.type(inseam, '70')
    await user.click(screen.getByRole('button', { name: 'Calculer ma taille' }))
    expect(screen.getByText(/Taille conseillée/)).not.toHaveTextContent('XL')
  })

  bug('B2 two sizes of a shoe make two basket lines', async () => {
    const user = userEvent.setup()
    renderWithProviders(<AddToBasket product={shoeProduct} sku={shoeProduct.skus[0]} image="" />)
    await user.click(screen.getByRole('button', { name: /^Ajouter —/ }))
    await user.click(screen.getByRole('radio', { name: '39' }))
    await user.click(screen.getByRole('button', { name: /^Ajouter —/ }))
    expect(basketItems().map((i: { size: string }) => i.size)).toEqual(['36', '39'])
  })

  bug('B3 a pack of 3 socks costs the displayed pack price', async () => {
    const user = userEvent.setup()
    await openPage(IDS.socks)
    await user.click(screen.getByRole('button', { name: 'Ajouter au panier — Pack 3' }))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await user.click(screen.getByRole('button', { name: /^Panier,/ }))
    const drawer = screen.getByRole('dialog')
    const total = within(drawer).getByText('Total').nextElementSibling!
    expect(total.textContent!.replace(/\s/g, ' ')).toBe('3,79 €')
  })

  bug('B4 picking a sock size keeps an in-stock SKU', async () => {
    const user = userEvent.setup()
    await openPage(IDS.socks)
    await user.click(screen.getByRole('radio', { name: '40' }))
    expect(screen.queryByText('Produit indisponible')).not.toBeInTheDocument()
  })

  bug('B5 "Annuler" only undoes the last addition', async () => {
    const user = userEvent.setup()
    renderWithProviders(<AddToBasket product={shoeProduct} sku={shoeProduct.skus[0]} image="" />)
    await user.click(screen.getByRole('button', { name: /^Ajouter —/ }))
    await user.click(screen.getByRole('radio', { name: '39' }))
    await user.click(screen.getByRole('button', { name: /^Ajouter —/ }))
    await user.click(screen.getAllByRole('button', { name: 'Annuler' }).at(-1)!)
    expect(basketItems()).toHaveLength(1)
  })

  bug('B6 saved preferences survive a reload', async () => {
    localStorage.setItem('caméléon:theme', 'light')
    localStorage.setItem('caméléon:a11y', JSON.stringify({ readingMode: false, textScale: 1.3, dyslexiaFont: true, aiMode: 'off' }))
    await openPage(IDS.shoe)
    expect(document.documentElement).toHaveClass('font-dyslexia')
  })

  bug('B7 the AI Débutant/Expert switch is reachable', async () => {
    await openPage(IDS.shoe)
    expect(screen.queryByRole('button', { name: 'Débutant' })).toBeInTheDocument()
  })

  bug('B8 the bike gets bike usage scenarios', async () => {
    await openPage(IDS.bike)
    expect(screen.queryByText('Match tennis')).not.toBeInTheDocument()
  })

  bug('B9 socks do not get shoe usage scenarios', async () => {
    await openPage(IDS.socks)
    expect(screen.queryByText('Footing route')).not.toBeInTheDocument()
  })

  bug('B10 remote product HTML is sanitized', async () => {
    mockChallengeFetch({ 'chaussettes.json': { ...socksJson, description: '<img src="x" onerror="alert(1)">' } })
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    window.history.replaceState(null, '', '/?product=300219')
    const { container } = render(<App />)
    await screen.findByRole('heading', { name: 'Le produit en détail' })
    expect(container.querySelector('[onerror]')).toBeNull()
  })

  bug('B11 every bike frame size can be chosen', async () => {
    await openPage(IDS.bike)
    expect(screen.queryAllByRole('radio', { name: 'M' })).not.toHaveLength(0)
  })

  bug('B12 the shoe size guide selects the size it recommends', async () => {
    const user = userEvent.setup()
    await openPage(IDS.shoe)
    await user.type(screen.getByRole('spinbutton'), '27.8')
    await user.click(screen.getByRole('button', { name: 'Trouver ma pointure' }))
    expect(screen.getAllByRole('radio', { name: '42' })[0]).toHaveAttribute('aria-checked', 'true')
  })
})
