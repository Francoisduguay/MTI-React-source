import { expect, test } from '@playwright/test'
import { loginAs, navigateInApp } from './helpers'

test.describe('authentification', () => {
  test('affiche une erreur quand les identifiants sont incorrects', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill('alice@example.com')
    await page.getByLabel('Mot de passe').fill('mauvais-mot-de-passe')
    await page.getByRole('button', { name: 'Se connecter' }).click()

    await expect(page.getByText('Email ou mot de passe incorrect')).toBeVisible()
    await expect(page).toHaveURL(/\/login$/)
  })

  test('connecte un utilisateur et affiche son nom dans l\'en-tête', async ({ page }) => {
    await loginAs(page, 'alice')

    await expect(page).toHaveURL('/')
    await expect(page.getByRole('banner').getByText('Alice Martin')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Administration' })).toHaveCount(0)
  })

  test('déconnecte l\'utilisateur et le renvoie sur la page de connexion', async ({ page }) => {
    await loginAs(page, 'alice')
    await page.getByRole('button', { name: 'Déconnexion' }).click()

    await expect(page).toHaveURL(/\/login$/)
  })

  test('redirige vers la connexion une page protégée sans session', async ({ page }) => {
    await page.goto('/me')

    await expect(page).toHaveURL(/\/login$/)
  })

  test('renvoie un utilisateur simple vers l\'accueil depuis une route ADMIN', async ({ page }) => {
    await loginAs(page, 'alice')
    await navigateInApp(page, '/admin')

    await expect(page).toHaveURL('/')
    await expect(page.getByRole('heading', { name: 'Administration du parking' })).toHaveCount(0)
  })
})