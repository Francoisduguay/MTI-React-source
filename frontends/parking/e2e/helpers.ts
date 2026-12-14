import { expect, type Page } from '@playwright/test'

export type DemoAccount = 'admin' | 'hugo' | 'ines' | 'alice' | 'bob'

interface Account {
  email: string
  password: string
  displayName: string
}

/**
 * Comptes des tests. L'admin est créé par le backend au démarrage (ADMIN_EMAIL / ADMIN_PASSWORD de backend/.env) ;
 * les autres sont créés par seed.setup.ts (mêmes rôles que les comptes de démonstration de l'ancien bouchon).
 */
export const ACCOUNTS: Record<DemoAccount, Account> = {
  admin: { email: process.env.E2E_ADMIN_EMAIL ?? 'admin@example.com', password: process.env.E2E_ADMIN_PASSWORD ?? 'change-me', displayName: 'Administrateur' },
  hugo: { email: 'hugo@example.com', password: 'hugo-e2e-123', displayName: 'Hugo Titulaire' },
  ines: { email: 'ines@example.com', password: 'ines-e2e-123', displayName: 'Inès Titulaire' },
  alice: { email: 'alice@example.com', password: 'alice-e2e-123', displayName: 'Alice Martin' },
  bob: { email: 'bob@example.com', password: 'bob-e2e-123', displayName: 'Bob Durand' },
}

export async function loginAs(page: Page, account: DemoAccount) {
  const { email, password } = ACCOUNTS[account]
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe').fill(password)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByRole('heading', { name: 'Places du jour', level: 1 })).toBeVisible()
}

export async function navigateInApp(page: Page, path: string) {
  await page.evaluate((to) => {
    window.history.pushState({}, '', to)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, path)
}
