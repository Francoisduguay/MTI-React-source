import { expect, type Page } from '@playwright/test'

export type DemoAccount = 'admin' | 'hugo' | 'ines' | 'alice' | 'bob'

export async function loginAs(page: Page, account: DemoAccount) {
  await page.goto('/login')
  await page.getByRole('row', { name: new RegExp(`${account}@example\\.com`) }).getByRole('button', { name: 'Utiliser' }).click()
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByRole('heading', { name: 'Places du jour', level: 1 })).toBeVisible()
}

export async function navigateInApp(page: Page, path: string) {
  await page.evaluate((to) => {
    window.history.pushState({}, '', to)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, path)
}