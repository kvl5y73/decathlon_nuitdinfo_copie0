import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { AppProvider, useApp } from '../../src/store/appContext'
import { BasketProvider, useBasket } from '../../src/store/basketContext'
import { flyToStore, setBasketIconRect } from '../../src/store/flyToStore'
import { ToastProvider, useToast } from '../../src/store/toastContext'
import { shoeProduct } from '../../src/data/shoe'

const basket = () =>
  renderHook(() => useBasket(), { wrapper: ({ children }: { children: ReactNode }) => <BasketProvider>{children}</BasketProvider> })

const add = (hook: ReturnType<typeof basket>, skuId = 'a', price = 10, qty?: number) =>
  act(() => hook.result.current.addItem(shoeProduct, skuId, '42', 'Shoe', price, 'img', qty))

describe('basket store', () => {
  it('creates lines and computes count and subtotal', () => {
    const hook = basket()
    add(hook, 'a', 10, 2)
    add(hook, 'b', 5)
    expect(hook.result.current).toMatchObject({ itemCount: 3, subtotal: 25 })
  })

  it('merges the same SKU', () => {
    const hook = basket()
    add(hook)
    add(hook)
    expect(hook.result.current.state.items).toHaveLength(1)
    expect(hook.result.current.itemCount).toBe(2)
  })

  it('updates quantity but never below 1', () => {
    const hook = basket()
    add(hook)
    act(() => hook.result.current.setQty('a', 4))
    expect(hook.result.current.itemCount).toBe(4)
    act(() => hook.result.current.setQty('a', 0))
    expect(hook.result.current.itemCount).toBe(1)
  })

  it('removes and restores a line', () => {
    const hook = basket()
    add(hook)
    act(() => hook.result.current.removeItem('a'))
    expect(hook.result.current.itemCount).toBe(0)
    expect(hook.result.current.canUndo).toBe(true)
    act(() => hook.result.current.undo())
    expect(hook.result.current.itemCount).toBe(1)
  })

  it('clears and toggles the drawer', () => {
    const hook = basket()
    add(hook)
    act(() => hook.result.current.dispatch({ type: 'TOGGLE_DRAWER' }))
    expect(hook.result.current.state.isOpen).toBe(true)
    act(() => hook.result.current.dispatch({ type: 'CLEAR' }))
    expect(hook.result.current.state).toMatchObject({ items: [], isOpen: false })
  })

  it('requires its provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useBasket())).toThrow('within a BasketProvider')
    expect(() => renderHook(() => useApp())).toThrow('within an AppProvider')
    expect(() => renderHook(() => useToast())).toThrow('within a ToastProvider')
  })
})

describe('app preferences store', () => {
  const app = () =>
    renderHook(() => useApp(), { wrapper: ({ children }: { children: ReactNode }) => <AppProvider>{children}</AppProvider> })

  it('cycles the theme system → dark → light → system', () => {
    const { result } = app()
    const seen = [result.current.state.theme]
    for (let i = 0; i < 3; i++) {
      act(() => result.current.toggleTheme())
      seen.push(result.current.state.theme)
    }
    expect(seen).toEqual(['system', 'dark', 'light', 'system'])
  })

  it('applies theme, font and text scale to the document and stores them', () => {
    const { result } = app()
    act(() => result.current.dispatch({ type: 'SET_THEME', theme: 'dark' }))
    act(() => result.current.dispatch({ type: 'SET_DYSLEXIA', value: true }))
    act(() => result.current.setTextScale(1.3))
    expect(document.documentElement).toHaveClass('dark', 'font-dyslexia')
    expect(document.documentElement.style.getPropertyValue('--font-size-scale')).toBe('1.3')
    expect(localStorage.getItem('caméléon:theme')).toBe('dark')
    expect(JSON.parse(localStorage.getItem('caméléon:a11y')!)).toMatchObject({ dyslexiaFont: true, textScale: 1.3 })
  })
})

describe('toast and fly-to stores', () => {
  it('shows then auto-dismisses a toast', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useToast(), { wrapper: ({ children }: { children: ReactNode }) => <ToastProvider>{children}</ToastProvider> })
    act(() => void result.current.show({ title: 'Hi', dismissAfter: 1000 }))
    expect(result.current.toasts).toHaveLength(1)
    act(() => void vi.advanceTimersByTime(1000))
    expect(result.current.toasts).toHaveLength(0)
    vi.useRealTimers()
  })

  it('remembers the basket icon position', () => {
    const rect = { left: 1 } as DOMRect
    setBasketIconRect(rect)
    expect(flyToStore.basketIcon).toBe(rect)
    setBasketIconRect(null)
  })
})
