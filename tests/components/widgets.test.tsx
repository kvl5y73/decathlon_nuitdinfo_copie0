import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CompleteKit } from '../../src/components/product/CompleteKit'
import { Repairability } from '../../src/components/product/Repairability'
import { SizeFinder } from '../../src/components/product/SizeFinder'
import { SizeGuide } from '../../src/components/product/SizeGuide'
import { Viewer360 } from '../../src/components/product/Viewer360'
import { Button } from '../../src/components/ui/Button'
import { shoeProduct } from '../../src/data/shoe'
import { basketItems, renderWithProviders } from '../helpers'

describe('Button', () => {
  it('is busy and disabled while loading', () => {
    render(<Button loading>Go</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
    expect(screen.getByRole('button')).toHaveTextContent('Chargement…')
  })
})

describe('SizeGuide validation', () => {
  it.each([
    ['', 'Longueur de pied invalide'],
    ['10', 'Longueur de pied invalide'],
    ['40', 'Longueur de pied invalide'],
    ['21', 'Pointure hors grille'],
  ])('rejects "%s"', async (value, message) => {
    const onSelect = vi.fn()
    const user = userEvent.setup()
    render(<SizeGuide onSelect={onSelect} />)
    if (value) await user.type(screen.getByRole('spinbutton'), value)
    await user.click(screen.getByRole('button', { name: 'Trouver ma pointure' }))
    expect(screen.getByText(new RegExp(message))).toBeInTheDocument()
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('converts a foot length to an EU size', async () => {
    const onSelect = vi.fn()
    const user = userEvent.setup()
    render(<SizeGuide onSelect={onSelect} />)
    await user.type(screen.getByRole('spinbutton'), '26')
    await user.click(screen.getByRole('button', { name: 'Trouver ma pointure' }))
    expect(onSelect).toHaveBeenCalledWith('40')
    expect(screen.getByText(/EU 40 —/)).toBeInTheDocument()
  })
})

describe('SizeFinder validation', () => {
  it.each([['', ''], ['175', ''], ['80', '175']])('rejects height "%s" / inseam "%s"', async (height, inseam) => {
    const user = userEvent.setup()
    render(<SizeFinder bikeSizes={[{ size: 'M', cm: '' }]} />)
    const [h, i] = screen.getAllByRole('spinbutton')
    if (height) await user.type(h, height)
    if (inseam) await user.type(i, inseam)
    await user.click(screen.getByRole('button', { name: 'Calculer ma taille' }))
    expect(screen.getByText('Saisissez une taille et une entrejambe valides (cm).')).toBeInTheDocument()
  })
})

describe('CompleteKit', () => {
  it('adds one accessory to the basket', async () => {
    const user = userEvent.setup()
    renderWithProviders(<CompleteKit title="Kit" subtitle="" accessories={shoeProduct.accessories!} addAll={() => {}} added={false} />)
    await user.click(screen.getAllByRole('button', { name: '+ Ajouter' })[1])
    expect(basketItems()).toMatchObject([{ skuId: 'acc-bottle', size: 'TU', qty: 1, price: 7.99 }])
  })
})

describe('Repairability', () => {
  it('shows the score and the workshop only when provided', () => {
    const { rerender } = render(<Repairability score={8} label="Réparable" />)
    expect(screen.getByText('8/10')).toBeInTheDocument()
    expect(screen.queryByText(/Atelier disponible/)).not.toBeInTheDocument()
    rerender(<Repairability score={8} label="" workshop={{ available: true, store: 'Nation', distance: '2 km' }} />)
    expect(screen.getByText(/Atelier disponible — Nation/)).toBeInTheDocument()
  })
})

describe('Viewer360', () => {
  it('shows a photo gallery without a 3D model', async () => {
    const user = userEvent.setup()
    render(<Viewer360 images={['a.jpg', 'b.jpg']} alt="Shoe" />)
    expect(screen.getByRole('img', { name: 'Shoe' })).toHaveAttribute('src', 'a.jpg')
    await user.click(screen.getByRole('button', { name: 'Photo 2' }))
    expect(screen.getByRole('img', { name: 'Shoe' })).toHaveAttribute('src', 'b.jpg')
  })

  it('falls back to the photo when the model fails to load', () => {
    const { container } = render(<Viewer360 model3d="/m.glb" images={['a.jpg']} alt="Shoe" />)
    expect(screen.getByRole('slider', { name: 'Rotate product 360°' })).toBeDisabled()
    act(() => void fireEvent(container.querySelector('model-viewer')!, new Event('error')))
    expect(screen.getByRole('status')).toHaveTextContent('3D view could not load')
  })
})
