import { expect, test } from '@playwright/test'
import { loginAs } from './helpers'

test.describe('administration du parking', () => {
  test('accède à la page d\'administration depuis le menu', async ({ page }) => {
    await loginAs(page, 'admin')
    await page.getByRole('link', { name: 'Administration' }).click()

    await expect(page).toHaveURL(/\/admin$/)
    await expect(page.getByRole('heading', { name: 'Administration du parking' })).toBeVisible()
    await expect(page.getByRole('combobox', { name: 'Titulaire de A-01' })).toBeVisible()
  })

  test('ajoute une place', async ({ page }) => {
    await loginAs(page, 'admin')
    await page.getByRole('link', { name: 'Administration' }).click()

    await page.getByPlaceholder('Numéro (ex. C-01)').fill('C-01')
    await page.getByPlaceholder('Niveau').fill('Sous-sol -3')
    await page.getByRole('button', { name: 'Ajouter' }).click()

    await expect(page.getByRole('combobox', { name: 'Titulaire de C-01' })).toBeVisible()
  })

  test('affiche le taux d\'utilisation de chaque place', async ({ page }) => {
    await loginAs(page, 'admin')
    await page.getByRole('link', { name: 'Administration' }).click()

    await expect(page.getByRole('heading', { name: 'Utilisation' })).toBeVisible()
    await expect(page.getByRole('progressbar')).toHaveCount(5)
  })
})