import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AiToggle } from '../../src/components/product/AiToggle'
import { Listen } from '../../src/components/product/Listen'
import { useApp } from '../../src/store/appContext'
import { renderWithProviders } from '../helpers'

const product = { catchline: 'Accroche', description: '<p>Texte <b>technique</b>.</p>' }

// The app has no control that turns AI mode on (see known-bugs), so tests do it directly.
function EnableAi() {
  const { dispatch } = useApp()
  return <button onClick={() => dispatch({ type: 'SET_AI_MODE', mode: 'beginner' })}>enable</button>
}

const enable = async () => {
  const user = userEvent.setup()
  renderWithProviders(<><EnableAi /><AiToggle product={product} /></>)
  await user.click(screen.getByRole('button', { name: 'enable' }))
  return user
}

describe('AiToggle', () => {
  it('falls back to static text without an LLM configured', async () => {
    await enable()
    expect(await screen.findByText(/Service indisponible/)).toBeInTheDocument()
    expect(screen.getByText(/Texte technique \./)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('calls the configured endpoint and caches the answer', async () => {
    vi.stubEnv('VITE_LLM_ENDPOINT', 'https://llm.test/chat')
    vi.stubEnv('VITE_LLM_KEY', 'test-key')
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ choices: [{ message: { content: 'Version simple' } }] })))
    vi.stubGlobal('fetch', fetchMock)
    await enable()
    expect(await screen.findByText('Version simple')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('https://llm.test/chat', expect.objectContaining({ method: 'POST' }))
    expect(localStorage.getItem('caméléon:ai-cache')).toContain('Version simple')
  })
})

describe('Listen', () => {
  it('is disabled when speech synthesis is unavailable', () => {
    renderWithProviders(<Listen text="Bonjour" />)
    expect(screen.getByRole('button', { name: 'Écouter la description' })).toBeDisabled()
  })

  it('reads the text in French and can stop', async () => {
    const speech = { speak: vi.fn(), cancel: vi.fn(), getVoices: () => [], addEventListener: vi.fn(), removeEventListener: vi.fn() }
    vi.stubGlobal('speechSynthesis', speech)
    vi.stubGlobal('SpeechSynthesisUtterance', class { lang = ''; rate = 1; constructor(public text: string) {} })
    const user = userEvent.setup()
    renderWithProviders(<Listen text="Bonjour" />)
    await user.click(screen.getByRole('button', { name: 'Écouter la description' }))
    expect(speech.speak).toHaveBeenCalledWith(expect.objectContaining({ text: 'Bonjour', lang: 'fr-FR' }))
    await user.click(screen.getByRole('button', { name: 'Arrêter la lecture' }))
    expect(screen.getByRole('button', { name: 'Écouter la description' })).toBeInTheDocument()
  })
})
