import { defineConfig, devices } from '@playwright/test'

// Tests de bout en bout contre le vrai backend (http://localhost:8080, cd backend && docker compose up -d) :
// Playwright lance le front (npm run dev, proxy /api) sauf si E2E_BASE_URL vise un front déjà lancé.
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:5127'

export default defineConfig({
  testDir: './e2e',
  // les tests partagent la même base : exécution en série
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    locale: 'fr-FR',
    // le backend raisonne en heure de Paris (jours ouvrés, « aujourd'hui »)
    timezoneId: 'Europe/Paris',
    trace: 'retain-on-failure',
  },
  projects: [
    // jeu de données recréé par l'API avant les tests
    { name: 'setup', testMatch: /seed\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'npm run dev',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
})
