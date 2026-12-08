import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { App } from '../src/App'
import { ToastContainer } from '../src/components/basket/Toast'
import { AppProvider, useApp } from '../src/store/appContext'
import { BasketProvider, useBasket } from '../src/store/basketContext'
import { ToastProvider } from '../src/store/toastContext'
import { mockChallengeFetch } from './fixtures/challenge'

export const IDS = { socks: '300219', bike: '342976', shoe: 'shoe-kiprun-kd900' }

/** Exposes provider state to assertions. */
export function Probe() {
  const basket = useBasket()
  const app = useApp()
  return (
    <>
      <output data-testid="basket">{JSON.stringify(basket.state.items)}</output>
      <output data-testid="app">{JSON.stringify(app.state)}</output>
    </>
  )
}

export function renderWithProviders(ui: ReactNode) {
  return render(
    <BasketProvider>
      <AppProvider>
        <ToastProvider>
          <ToastContainer />
          {ui}
          <Probe />
        </ToastProvider>
      </AppProvider>
    </BasketProvider>,
  )
}

export const basketItems = () => JSON.parse(screen.getByTestId('basket').textContent!)
export const appState = () => JSON.parse(screen.getByTestId('app').textContent!)

export async function openPage(id?: string) {
  mockChallengeFetch()
  window.history.replaceState(null, '', id ? `/?product=${id}` : '/')
  const view = render(<App />)
  await screen.findByRole('heading', { name: 'Ajouter au panier' })
  return view
}
