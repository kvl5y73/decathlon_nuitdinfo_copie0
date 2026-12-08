/*
 * Regenerates docs/screenshots/ at 1440px wide.
 *
 *   npx playwright install chromium   (once)
 *   npm run screenshots
 *
 * Starts its own Vite dev server. Product data and images are the real ones the
 * app loads at runtime, so an internet connection is required. The app has no
 * accounts or database: states are reached by driving the UI, or by blocking
 * requests to simulate failures.
 */
import { mkdir, readdir, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const outDir = fileURLToPath(new URL('../docs/screenshots/', import.meta.url))
const SOCKS = '300219'
const BIKE = '342976'
const SHOE = 'shoe-kiprun-kd900'
const REMOTE_DATA = '**/raw.githubusercontent.com/**'

// Empty values so a local .env file can never leak a key into a screenshot run.
process.env.VITE_LLM_ENDPOINT = ''
process.env.VITE_LLM_KEY = ''

const click = (page, name) => page.getByRole('button', { name }).first().click()
const radio = (page, name) => page.getByRole('radio', { name, exact: true }).first().click()
const basket = (page) => click(page, /^Panier,/)
const addShoe = async (page) => {
  await radio(page, '42')
  await click(page, /^Ajouter —/)
}

/** `viewport: true` captures the window only, for overlays pinned to it. */
const shots = [
  { name: 'loading', viewport: true, loading: true, before: (page) => page.route(REMOTE_DATA, () => {}) },
  { name: 'socks-simple-page', id: SOCKS },
  { name: 'shoe-standard-page', id: SHOE },
  { name: 'bike-technical-page', id: BIKE },
  { name: 'bike-tab-transmission', id: BIKE, run: (page) => click(page, 'Transmission') },
  { name: 'bike-tab-wheels', id: BIKE, run: (page) => click(page, 'Roues') },
  { name: 'bike-tab-weight', id: BIKE, run: (page) => click(page, 'Poids') },
  {
    name: 'shoe-size-guide-result', id: SHOE,
    run: async (page) => {
      await page.getByPlaceholder('26,5').fill('27.8')
      await click(page, 'Trouver ma pointure')
    },
  },
  {
    name: 'shoe-size-guide-error', id: SHOE,
    run: async (page) => {
      await page.getByPlaceholder('26,5').fill('10')
      await click(page, 'Trouver ma pointure')
    },
  },
  {
    name: 'bike-size-finder-result', id: BIKE,
    run: async (page) => {
      await page.getByPlaceholder('175').fill('178')
      await page.getByPlaceholder('82').fill('82')
      await click(page, 'Calculer ma taille')
    },
  },
  { name: 'bike-size-finder-error', id: BIKE, run: (page) => click(page, 'Calculer ma taille') },
  {
    name: 'socks-foot-length-guide', id: SOCKS,
    run: async (page) => {
      await page.getByPlaceholder('26,5').fill('27.8')
      await click(page, 'Voir ma taille')
    },
  },
  { name: 'socks-sold-out', id: SOCKS, run: (page) => radio(page, '40') },
  {
    name: 'socks-notify-me', id: SOCKS,
    run: async (page) => {
      await radio(page, '40')
      await click(page, 'Me notifier dès le retour')
    },
  },
  { name: 'shoe-added-toast', id: SHOE, viewport: true, run: addShoe },
  { name: 'basket-empty', id: SHOE, viewport: true, run: basket },
  {
    name: 'basket-with-items', id: SHOE, viewport: true,
    run: async (page) => {
      await addShoe(page)
      await click(page, '+ Ajouter')
      await basket(page)
    },
  },
  { name: 'reading-mode', id: SHOE, run: (page) => click(page, /Lecture épurée/) },
  {
    name: 'dyslexia-font-large-text', id: SHOE,
    run: async (page) => {
      await click(page, /Dyslexie/)
      await click(page, /100%/)
      await click(page, /115%/)
    },
  },
  { name: 'dark-theme', id: SHOE, colorScheme: 'dark' },
  {
    name: '3d-view-unavailable', id: SHOE,
    before: (page) => page.route('**/models/sock.glb', (route) => route.abort()),
  },
  {
    name: 'remote-data-unavailable',
    before: (page) => page.route(REMOTE_DATA, (route) => route.abort()),
  },
  { name: 'product-not-found', id: 'does-not-exist', viewport: true, notFound: true },
]

async function settle(page) {
  // Lazy or remote images, web fonts, then CSS transitions.
  await page.waitForLoadState('networkidle')
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((img) =>
        img.complete ? null : new Promise((done) => { img.onload = img.onerror = done }),
      ),
    )
    const viewer = document.querySelector('model-viewer')
    if (viewer && !viewer.loaded) await new Promise((done) => viewer.addEventListener('load', done, { once: true }))
  })
  await page.waitForTimeout(700)
}

const server = await createServer({ root, server: { port: 5199 }, logLevel: 'error' })
await server.listen()
const base = server.resolvedUrls.local[0]
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })

await mkdir(outDir, { recursive: true })
for (const file of await readdir(outDir)) if (file.endsWith('.png')) await rm(outDir + file)

let failures = 0
try {
  for (const [index, shot] of shots.entries()) {
    const file = `${String(index + 1).padStart(2, '0')}-${shot.name}.png`
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: 'fr-FR',
      colorScheme: shot.colorScheme ?? 'light',
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    const problems = []
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('response', (res) => res.status() >= 400 && problems.push(`${res.status()} ${res.url()}`))
    try {
      await shot.before?.(page)
      await page.goto(shot.id ? `${base}?product=${shot.id}` : base)
      if (shot.loading) {
        await page.getByText('Chargement des fiches produits…').waitFor()
      } else {
        const ready = shot.notFound ? 'Produit introuvable' : 'Ajouter au panier'
        await page.getByRole('heading', { name: ready }).waitFor()
        await settle(page)
        if (shot.run) {
          await shot.run(page)
          await page.waitForTimeout(700)
        }
      }
      // Clicks scroll the page; reset so the sticky header is not captured mid-page.
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await page.waitForTimeout(200)
      await page.screenshot({ path: outDir + file, fullPage: !shot.viewport })
      console.log('ok  ', file, problems.length ? `(${[...new Set(problems)].join('; ')})` : '')
    } catch (error) {
      failures++
      console.log('FAIL', file, error.message.split('\n')[0])
    }
    await context.close()
  }
} finally {
  await browser.close()
  await server.close()
}
process.exit(failures ? 1 : 0)
