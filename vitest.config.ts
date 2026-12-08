import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost/' } },
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    // Never pick up a developer's real LLM settings from .env files.
    env: { VITE_LLM_ENDPOINT: '', VITE_LLM_KEY: '' },
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
  },
})
