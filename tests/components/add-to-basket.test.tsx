import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AddToBasket } from '../../src/components/basket/AddToBasket'
import { shoeProduct } from '../../src/data/shoe'
import { basketItems, renderWithProviders } from '../helpers'

const sku = (size: string) => shoeProduct.skus.find((s) => s.size === size)!
const setup = (size = '36') => {
  renderWithProviders(<AddToBasket product={shoeProduct} sku={sku(size)} image="img.jpg" />)
  return userEvent.setup()
}
const addButton = () => screen.getByRole('button', { name: /^Ajouter —/ })

describe('AddToBasket', () => {
  it('adds the chosen size and quantity, then confirms with a toast', async () => {
    const user = setup()
    await user.click(screen.getByRole('radio', { name: '39' }))
    await user.click(screen.getByRole('button', { name: '' })) // "+" has no accessible name
    await user.click(addButton())
    expect(basketItems()).toMatchObject([{ productId: shoeProduct.id, size: '39', qty: 2, price: 129.99 }])
    expect(screen.getByText(/Taille 39/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '✓ Ajouté' })).toBeDisabled()
  })

  it('cannot decrease the quantity below 1', () => {
    setup()
    expect(screen.getByRole('button', { name: 'Diminuer la quantité' })).toBeDisabled()
  })

  it('removes the line when the toast is undone', async () => {
    const user = setup()
    await user.click(addButton())
    await user.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(basketItems()).toEqual([])
  })

  it('marks a sold-out size and ignores clicks on it', async () => {
    const user = setup()
    const chip = screen.getByRole('radio', { name: '45' })
    expect(chip).toHaveAttribute('aria-disabled', 'true')
    await user.click(chip)
    expect(chip).toHaveAttribute('aria-checked', 'false')
  })

  it('offers a notification instead of buying a sold-out SKU', async () => {
    const user = setup('45')
    expect(screen.getByText('Produit indisponible')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Ajouter/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Me notifier dès le retour' }))
    expect(screen.getByRole('button', { name: 'Vous serez averti ✓' })).toBeDisabled()
  })
})
