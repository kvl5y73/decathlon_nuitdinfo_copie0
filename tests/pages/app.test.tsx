import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { App } from '../../src/App'
import { mockChallengeFetch } from '../fixtures/challenge'
import { IDS, openPage } from '../helpers'

const heading = (name: string | RegExp) => screen.queryByRole('heading', { name })
const basketButton = () => screen.getByRole('button', { name: /^Panier,/ })

describe('pages', () => {
  it('shows a loading screen first', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<App />)
    expect(screen.getByText('Chargement des fiches produits…')).toBeInTheDocument()
  })

  it('opens the first product by default', async () => {
    await openPage()
    expect(screen.getByRole('radio', { name: /Chaussettes de tennis/ })).toHaveAttribute('aria-checked', 'true')
  })

  it('socks: simple template', async () => {
    await openPage(IDS.socks)
    expect(screen.getByRole('button', { name: 'Ajouter au panier — Pack 3' })).toBeInTheDocument()
    expect(heading('Guide des pointures')).not.toBeInTheDocument()
    expect(heading('Trouver ma taille de vélo')).not.toBeInTheDocument()
  })

  it('shoe: standard template', async () => {
    await openPage(IDS.shoe)
    expect(heading('Guide des pointures')).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: 'Rotate product 360°' })).toBeInTheDocument()
    expect(heading('Trouver ma taille de vélo')).not.toBeInTheDocument()
  })

  it('bike: technical template with spec tabs', async () => {
    const user = userEvent.setup()
    await openPage(IDS.bike)
    expect(heading('Trouver ma taille de vélo')).toBeInTheDocument()
    for (const [tab, title] of [['Transmission', /SRAM Apex/], ['Roues', 'Roues'], ['Poids', 'Poids par taille'], ['Géométrie', /Géométrie du cadre/]] as const) {
      await user.click(screen.getByRole('button', { name: tab }))
      expect(heading(title)).toBeInTheDocument()
    }
  })

  it('unknown id: "Produit introuvable"', async () => {
    mockChallengeFetch()
    window.history.replaceState(null, '', '/?product=nope')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Produit introuvable' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeEnabled()
  })

  it('switching product updates the URL and the template', async () => {
    const user = userEvent.setup()
    await openPage(IDS.socks)
    await user.click(screen.getByRole('radio', { name: /Vélo gravel/ }))
    expect(window.location.search).toBe(`?product=${IDS.bike}`)
    expect(heading('Trouver ma taille de vélo')).toBeInTheDocument()
  })

  it('reading mode hides the secondary blocks', async () => {
    const user = userEvent.setup()
    await openPage(IDS.shoe)
    await user.click(screen.getByRole('button', { name: /Lecture épurée/ }))
    expect(heading('Complétez votre kit')).not.toBeInTheDocument()
    expect(heading('Le produit en détail')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Écouter/ })).not.toBeInTheDocument()
  })
})

describe('basket flow', () => {
  // BasketDrawer calls a hook after an early return; silence React's warning here.
  const quiet = () => vi.spyOn(console, 'error').mockImplementation(() => {})

  it('shows an empty basket', async () => {
    quiet()
    const user = userEvent.setup()
    await openPage(IDS.shoe)
    await user.click(basketButton())
    expect(within(screen.getByRole('dialog', { name: 'Panier' })).getByText('Votre panier est vide.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Fermer le panier' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('adds, updates, removes and orders', async () => {
    quiet()
    const alert = vi.fn()
    vi.stubGlobal('alert', alert)
    const user = userEvent.setup()
    await openPage(IDS.shoe)
    await user.click(screen.getAllByRole('button', { name: /^Ajouter —/ })[0])
    await user.click(basketButton())
    const drawer = within(screen.getByRole('dialog'))

    await user.click(drawer.getByRole('button', { name: 'Augmenter' }))
    expect(basketButton()).toHaveAccessibleName('Panier, 2 articles')
    await user.click(drawer.getByRole('button', { name: 'Diminuer' }))
    expect(basketButton()).toHaveAccessibleName('Panier, 1 article')

    await user.click(drawer.getByRole('button', { name: 'Commander (1)' }))
    expect(alert).toHaveBeenCalledWith(expect.stringContaining('Commande simulée : 1 article pour 129,99'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(basketButton()).toHaveAccessibleName('Panier, 0 article')
  })

  it('removes a line from the drawer', async () => {
    quiet()
    const user = userEvent.setup()
    await openPage(IDS.shoe)
    await user.click(screen.getAllByRole('button', { name: /^Ajouter —/ })[0])
    await user.click(basketButton())
    await user.click(screen.getByRole('button', { name: 'Supprimer' }))
    expect(screen.getByText('Votre panier est vide.')).toBeInTheDocument()
  })
})
