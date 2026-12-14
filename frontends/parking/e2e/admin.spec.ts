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
    // numéro unique : la base garde les places d'un lancement à l'autre
    const number = `E${Date.now().toString(36).slice(-4).toUpperCase()}`
    await loginAs(page, 'admin')
    await page.getByRole('link', { name: 'Administration' }).click()

    await page.getByPlaceholder('Numéro (ex. C-01)').fill(number)
    await page.getByPlaceholder('Niveau').fill('Sous-sol -3')
    await page.getByRole('button', { name: 'Ajouter' }).click()

    await expect(page.getByRole('combobox', { name: `Titulaire de ${number}` })).toBeVisible()
  })

  test('affiche le taux d\'utilisation de chaque place', async ({ page }) => {
    await loginAs(page, 'admin')
    await page.getByRole('link', { name: 'Administration' }).click()

    await expect(page.getByRole('heading', { name: 'Utilisation' })).toBeVisible()
    // une barre par place (au moins les 5 du jeu de données)
    const spots = page.getByRole('combobox', { name: /^Titulaire de / })
    await expect(spots.nth(4)).toBeVisible()
    await expect(page.getByRole('progressbar')).toHaveCount(await spots.count())
  })
})