import { expect, test } from '@playwright/test'
import { ACCOUNTS } from './helpers'

test('un administrateur crée, modifie puis supprime un compte utilisateur', async ({ page }) => {
  // email unique : le test peut être rejoué sur la même base
  const email = `e2e-${Date.now()}@example.com`
  page.on('dialog', (dialog) => dialog.accept()) // confirmation de suppression

  // Une page protégée renvoie vers la connexion, puis y ramène une fois connecté.
  await page.goto('/users')
  await expect(page).toHaveURL(/\/login$/)
  await page.getByLabel('Email').fill(ACCOUNTS.admin.email)
  await page.getByLabel('Mot de passe').fill(ACCOUNTS.admin.password)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page).toHaveURL(/\/users$/)
  await expect(page.getByRole('heading', { name: 'Utilisateurs', level: 1 })).toBeVisible()

  // Création
  const form = page.getByRole('complementary')
  await form.getByLabel('Nom affiché').fill('Testeur E2E')
  await form.getByLabel('Email').fill(email)
  await form.getByLabel('Mot de passe').fill('motdepasse-e2e')
  await form.getByRole('button', { name: 'Créer' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Utilisateur créé.' })).toBeVisible()

  // Recherche
  await page.getByRole('searchbox', { name: 'Rechercher un utilisateur' }).fill(email)
  await page.getByRole('button', { name: 'Rechercher' }).click()
  const row = page.getByRole('row').filter({ hasText: email })
  await expect(row).toContainText('Testeur E2E')

  // Modification
  await row.getByRole('button', { name: 'Modifier Testeur E2E' }).click()
  await expect(form.getByRole('heading', { name: "Modifier l'utilisateur" })).toBeVisible()
  await form.getByLabel('Nom affiché').fill('Testeur E2E modifié')
  await form.getByLabel('Compte actif').uncheck()
  await form.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Utilisateur modifié.' })).toBeVisible()
  await expect(row).toContainText('Testeur E2E modifié')
  await expect(row).toContainText('désactivé')

  // Suppression
  await row.getByRole('button', { name: 'Supprimer Testeur E2E modifié' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Utilisateur supprimé.' })).toBeVisible()
  await expect(page.getByText(`Aucun utilisateur ne correspond à « ${email} ».`)).toBeVisible()
})
