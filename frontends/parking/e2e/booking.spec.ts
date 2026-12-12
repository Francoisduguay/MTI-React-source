import { expect, test } from '@playwright/test'
import { loginAs } from './helpers'

test.describe('réservation d\'une place', () => {
  test('réserve puis annule une place libre', async ({ page }) => {
    await loginAs(page, 'alice')
    await page.getByRole('tab').nth(2).click()
    await expect(page.getByRole('listitem').filter({ hasText: 'A-01' })).toContainText('Libérée')

    const freeSpot = page.getByRole('listitem').filter({ hasText: 'Libre' }).first()
    const number = (await freeSpot.getByText(/^[A-Z]-\d{2}$/).textContent()) ?? ''
    await freeSpot.getByRole('button', { name: 'Réserver' }).click()

    await expect(page.getByText(`Place ${number} réservée.`)).toBeVisible()
    await expect(page.getByText(`Vous avez la place ${number} ce jour-là.`)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Réserver' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Annuler' }).click()

    await expect(page.getByText('Réservation annulée.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Réserver' }).first()).toBeVisible()
  })

  test('refuse une seconde réservation le même jour', async ({ page }) => {
    await loginAs(page, 'alice')
    await expect(page.getByText('Vous avez la place A-01 ce jour-là.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Réserver' })).toHaveCount(0)
  })

  test('affiche la réservation dans « Ma place »', async ({ page }) => {
    await loginAs(page, 'alice')
    await page.getByRole('link', { name: 'Ma place' }).click()

    await expect(page.getByRole('heading', { name: 'Mes réservations' })).toBeVisible()
    await expect(page.getByRole('listitem').filter({ hasText: 'place A-01' })).toBeVisible()
    await expect(page.getByText('Vous n\'avez pas de place attitrée')).toBeVisible()
  })
})