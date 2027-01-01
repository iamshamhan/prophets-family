import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  workers: 3,
  fullyParallel: true,
  reporter: 'line',
  use: { baseURL: 'http://localhost:4173', channel: 'msedge' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
  // DEMO_VIDEO adds one sample video to this test build only.
  webServer: {
    command: 'npm run build && npx serve out -l 4173 -L', url: 'http://localhost:4173', env: { DEMO_VIDEO: '1' },
    timeout: 180_000, reuseExistingServer: false,
  },
})
