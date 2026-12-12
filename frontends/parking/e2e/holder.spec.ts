import { expect, test } from '@playwright/test'
import { loginAs } from './helpers'

test.describe('titulaire d\'une place', () => {
  test('libère un jour puis reprend sa place', async ({ page }) => {
    await loginAs(page, 'hugo')
    await page.getByRole('link', { name: 'Ma place' }).click()

    await expect(page.getByText('Vous êtes titulaire de la place')).toBeVisible()
    const takeBackButtons = page.getByRole('button').filter({ hasText: 'Reprendre' })
    const before = await takeBackButtons.count()

    await page.getByRole('checkbox').first().check()
    await page.getByRole('button', { name: 'Libérer 1 jour(s)' }).click()

    await expect(takeBackButtons).toHaveCount(before + 1)
    await takeBackButtons.last().click()
    await expect(takeBackButtons).toHaveCount(before)
  })

  test('ne peut pas reprendre une place déjà réservée par un collègue', async ({ page }) => {
    await loginAs(page, 'hugo')
    await page.getByRole('link', { name: 'Ma place' }).click()

    await expect(page.getByText('réservée par un collègue')).toBeVisible()
  })
})