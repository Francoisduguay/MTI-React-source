# Refaire le TP React de A à Z, à la main

Ce guide permet de refaire **tout le TP « Parking d'entreprise »** (front n° 27) en partant uniquement de ce que fournit le sujet :

- l'archive **`source.tar.gz`** (le backend Java et les 56 fronts bouchonnés) ;
- le sujet **`NOTATION.md`**.

Tu n'as besoin d'aucun autre dépôt : **tout le code à écrire est dans ce document**, étape par étape, dans l'ordre où il faut l'écrire. Chaque étape correspond à **un commit**. Elle donne :

- **l'objectif**, et pourquoi elle arrive à ce moment-là (le sujet note la démarche, donc l'ordre compte) ;
- **les commandes** à lancer ;
- **les fichiers** à créer ou modifier, avec leur contenu complet (ou un diff quand le fichier change peu) ;
- **les vérifications** qui doivent passer avant de commiter ;
- **le message de commit** à utiliser.

Les **étapes 1 à 3** reprennent le travail fait au départ par Szymon dans le dépôt d'origine (import, tests Playwright sur les bouchons, réorganisation en `app/` / `features/` / `lib/`). Les **étapes 4 à 15** sont la démarche de refactoring, de branchement et de documentation qui s'appuie dessus. Refais-les toutes, dans l'ordre : chacune suppose la précédente.

> Les composants de `components/ui` et `components/layout`, ainsi que `lib/api`, `lib/hooks`, `features/auth`, `features/users`, la configuration Storybook et le proxy `/api`, se reprennent **tels quels** sur n'importe lequel des 56 fronts : ils partagent le même gabarit. Seuls `features/parking` et les pages sont propres au parking.

---

## Sommaire

- [Partie A — Préparer le terrain](#partie-a--préparer-le-terrain)
  - [A.1 Ce que dit le sujet](#a1-ce-que-dit-le-sujet)
  - [A.2 Installer les outils](#a2-installer-les-outils)
  - [A.3 Créer le dépôt GitHub et régler Git](#a3-créer-le-dépôt-github-et-régler-git)
  - [A.4 Lancer le backend](#a4-lancer-le-backend)
  - [A.5 L'outil de comparaison visuelle (hors dépôt)](#a5-loutil-de-comparaison-visuelle-hors-dépôt)
- [Partie B — Les 15 étapes](#partie-b--les-15-étapes)
  - [Étape 1 — Importer le backend et le front fourni](#étape-1--importer-le-backend-et-le-front-fourni)
  - [Étape 2 — Tests E2E Playwright sur les bouchons](#étape-2--tests-e2e-playwright-sur-les-bouchons)
  - [Étape 3 — Réorganiser en app/, features/ et lib/](#étape-3--réorganiser-en-app-features-et-lib)
  - [Étape 4 — Mettre en place Storybook](#étape-4--mettre-en-place-storybook)
  - [Étape 5 — Extraire les design tokens, supprimer le CSS mort](#étape-5--extraire-les-design-tokens-supprimer-le-css-mort)
  - [Étape 6 — Composants de base](#étape-6--composants-de-base)
  - [Étape 7 — Composants de formulaire](#étape-7--composants-de-formulaire)
  - [Étape 8 — Primitives et gabarits de mise en page](#étape-8--primitives-et-gabarits-de-mise-en-page)
  - [Étape 9 — Composants d'affichage](#étape-9--composants-daffichage)
  - [Étape 10 — Composants métier du parking](#étape-10--composants-métier-du-parking)
  - [Étape 11 — Brancher le backend](#étape-11--brancher-le-backend)
  - [Étape 12 — Expiration du jeton et refresh token](#étape-12--expiration-du-jeton-et-refresh-token)
  - [Étape 13 — Page de gestion des utilisateurs (CRUD)](#étape-13--page-de-gestion-des-utilisateurs-crud)
  - [Étape 14 — Test E2E de la page Utilisateurs](#étape-14--test-e2e-de-la-page-utilisateurs)
  - [Étape 15 — README de la démarche](#étape-15--readme-de-la-démarche)
- [Partie C — Pour finir](#partie-c--pour-finir)

---

# Partie A — Préparer le terrain

## A.1 Ce que dit le sujet

`NOTATION.md` demande, sur le front attribué :

| Exigence | Étape(s) du guide |
|---|---|
| Brancher les appels au backend (aujourd'hui bouchonnés) | 11 |
| Bonnes pratiques UX/UI | 10, 11, 12, 13 |
| Ne pas changer le visuel des composants actuels | 5 à 10 (vérifié par captures, 0 pixel d'écart) |
| Faire une librairie de composants UI | 6 à 10, 13 |
| Storybook avec les composants et leurs différents cas | 4, puis à chaque composant |
| Au moins un test E2E avec Playwright | 2, adaptés au backend à l'étape 11, complétés à l'étape 14 |
| Auth, expiration de jeton, refresh token | 11, 12 |
| Page de gestion des utilisateurs (CRUD) | 13 |
| README qui explique la démarche, `.nvmrc`, historique git | 1 (`.nvmrc` fourni), 15, et un commit par étape |

Ce qui est évalué : la démarche de refactoring (ordre, tests, sécurité), la qualité et la réutilisation des composants, **aucune responsabilité CSS dans les pages**, et des composants **autoporteurs** (chaque composant a son CSS et ses stories).

Interdits : modifier le backend, changer la stack (React, React Router, Vite, Sass). Ajouter des bibliothèques est autorisé.

## A.2 Installer les outils

### Node avec nvm

Le front impose **Node 26.13.1** (fichier `.nvmrc` du front).

```bash
# installer nvm s'il n'est pas déjà là
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# ouvrir un nouveau terminal, puis :
nvm install 26.13.1
node -v      # attendu : v26.13.1
npm -v       # attendu : 11.20.x
```

### Le reste

- **Docker** avec Docker Compose (pour le backend), ou à défaut **Java 21 + Maven + PostgreSQL 16** ([A.4](#a4-lancer-le-backend)).
- **Git** et un compte **GitHub**.
- **Chrome ou Chromium**, avec ses outils de développement (`F12`). Playwright télécharge son propre Chromium pour les tests.

### Extraire l'archive

```bash
mkdir -p ~/tp-react && cd ~/tp-react
tar -xzf /chemin/vers/source.tar.gz      # crée ~/tp-react/source/
ls source                                 # backend  frontends  README.md
```

Lis `source/README.md` : il explique le backend, les ports, la simulation de pannes et de latence.

## A.3 Créer le dépôt GitHub et régler Git

1. Sur https://github.com/new, crée un dépôt **vide** : pas de README, pas de `.gitignore`, pas de licence. Sinon le premier push entre en conflit.
2. En local :

```bash
mkdir ~/tp-react/mon-depot && cd ~/tp-react/mon-depot
git init --object-format=sha1 -b main
git rev-parse --show-object-format      # attendu : sha1
git config user.name  "Ton Nom"
git config user.email "ton.email@exemple.fr"
git remote add origin https://github.com/<ton-compte>/<ton-depot>.git
```

**Pourquoi `--object-format=sha1` ?** Si ta configuration Git crée des dépôts en SHA-256 (`init.defaultObjectFormat = sha256`), GitHub refuse le push : `fatal: the receiving end does not support this repository's hash algorithm`. C'est ce qui est arrivé au dépôt d'origine, qu'il a fallu convertir (`git fast-export | git fast-import` vers un dépôt SHA-1). Autant partir du bon format.

**Le dépôt reprend la forme de l'archive** : `backend/` à la racine (jamais modifié) et le front dans `frontends/parking/`. Dans tout le guide, les chemins des fichiers sont donnés **depuis la racine du dépôt**, et les commandes `npm` se lancent dans `~/tp-react/mon-depot/frontends/parking`.

**Règles de commit** à suivre tout au long du TP :

- **une étape = un commit**, avec le message donné à la fin de chaque étape ;
- avant chaque commit, les vérifications de l'étape doivent passer (au minimum `npm run build`, et dès l'étape 4 `npm run build-storybook`) ;
- `git push` après chaque commit : l'historique fait partie du rendu ;
- pas de ligne `Co-Authored-By`, ni de mention d'outil de génération dans les messages ;
- ne jamais commiter `node_modules`, `dist`, `storybook-static`, `test-results`, ni les captures de comparaison.

## A.4 Lancer le backend

Le backend sert à partir de l'**étape 11** : jusque-là, le front est bouchonné et fonctionne seul. Le lancer dès maintenant permet d'explorer son API dans Swagger.

### Avec Docker (méthode normale)

```bash
cd ~/tp-react/source/backend
cp .env.example .env
docker compose up --build -d      # premier lancement : plusieurs minutes
```

Vérifier, une trentaine de secondes après le démarrage :

```bash
curl -s localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"change-me"}'
```

**Attendu** : un JSON qui commence par `{"accessToken":"eyJ…`.

- Swagger : http://localhost:8080/swagger-ui.html. Bouton *Authorize* : colle le `accessToken`, sans `Bearer`.
- Compte admin : **admin@example.com / change-me** (valeurs de `.env.example`).
- Logs : `docker compose logs -f backend`.
- Un PostgreSQL déjà lancé sur ta machine occupe le port 5432 : arrête-le d'abord.

### Sans Docker (Java 21 + PostgreSQL 16)

Si Docker n'est pas disponible ou plante (Docker Desktop a planté plusieurs fois pendant le TP d'origine) :

```bash
sudo -u postgres psql -c "create user platform with password 'change-me';"
sudo -u postgres psql -c "create database platform owner platform;"

cd ~/tp-react/source/backend
mvn -B -DskipTests package          # produit target/platform-1.0.0.jar

POSTGRES_DB=platform POSTGRES_USER=platform POSTGRES_PASSWORD=change-me \
JWT_SECRET=change-me-with-at-least-32-characters \
JWT_ACCESS_TTL=PT15M JWT_REFRESH_TTL=P7D \
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=change-me \
java -jar target/platform-1.0.0.jar
```

Même vérification avec `curl`. Si PostgreSQL écoute sur un autre port, ajoute `DB_PORT=<port>`.

> Construis le jar **dans `~/tp-react/source/backend`**, pas dans ton dépôt : le dossier `target/` n'a rien à faire dans l'historique (il est ignoré, mais autant ne pas le créer).

### Ce qu'il faut savoir du backend avant d'écrire le front

En lisant Swagger et le code (`source/backend/src/main/java/fr/epita/platform/`), on découvre les points qui dictent des choix du front :

1. **CORS** : `application.yml` n'autorise que les origines `localhost:5101` à `5111`. Le front du parking tourne sur **5127** et on n'a pas le droit de modifier le backend. Le front appellera donc des URL relatives `/api/...`, relayées vers le backend par Vite (en dev) et par nginx (en Docker), en retirant l'en-tête `Origin` ([étape 11](#étape-11--brancher-le-backend)).
2. **Jetons** : `POST /api/auth/login` renvoie `accessToken` (15 min), `refreshToken` (7 j) et `expiresIn` (en secondes) **dans le corps JSON**. `POST /api/auth/refresh` échange un refresh token contre un nouveau couple, et répond 401 s'il est invalide ou expiré. Il n'y a ni cookie ni endpoint de déconnexion.
3. **Erreurs** : toutes les erreurs suivent le même format `ErrorResponse` (`status`, `code`, `message`, `fields` pour les erreurs 400 de validation).
4. **Base vide** : au démarrage, il n'existe que l'admin (nom affiché « Administrateur »). Pas de place, pas d'autre compte. Les comptes de démonstration du bouchon (`hugo123`, `alice123`…) **n'existent pas** côté backend, et leurs mots de passe font moins de 8 caractères, le minimum exigé par `POST /api/users`.
5. **Parking** (`ParkingController`) : mêmes routes et mêmes DTO que le bouchon. `GET /api/parking/candidates` (utilisateurs actifs) est ouvert à tout utilisateur connecté ; `spots`, `admin/usage` et l'attribution d'un titulaire sont réservés aux ADMIN. Retirer ou changer le titulaire d'une place efface ses libérations à venir non réservées.
6. **Suppression d'un utilisateur** : les tables du parking le référencent avec `ON DELETE SET NULL` (titulaire) et `ON DELETE CASCADE` (réservations). Supprimer un titulaire libère donc sa place.

### Données de test

- **Étapes 1 à 10** : rien à faire, le front est bouchonné (comptes de démonstration sur la page de connexion).
- **À partir de l'étape 11** : `npm run e2e` recrée par l'API le jeu de données de l'ancien bouchon (comptes Hugo, Inès, Alice, Bob ; places A-01 à B-02 ; libérations ; une réservation d'Alice). Les mots de passe sont dans `frontends/parking/e2e/helpers.ts`.
- **Pour la pagination de la page Utilisateurs** (étape 13), il faut plus de 10 comptes :

```bash
B=localhost:8080
TOKEN=$(curl -s $B/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"change-me"}' | sed 's/.*"accessToken":"\([^"]*\)".*/\1/')
for i in $(seq 1 8); do
  curl -s -o /dev/null $B/api/users -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
    -d "{\"email\":\"salarie$i@example.com\",\"password\":\"password$i\",\"displayName\":\"Salarié $i\",\"role\":\"USER\"}"
done
```

Le jeton dure 15 minutes : si une commande renvoie 401, relance la ligne `TOKEN=…`.

## A.5 L'outil de comparaison visuelle (hors dépôt)

Le sujet impose de **ne pas changer le visuel**. Pour le prouver pendant le refactoring (étapes 5 à 10), on capture les écrans avant d'y toucher, puis on les compare après chaque étape. Tant que les données sont bouchonnées et la date figée, deux captures du même écran sont **identiques au pixel près** : tout écart vient du refactoring.

On utilise `toHaveScreenshot` de Playwright, avec **0 pixel de tolérance**. C'est un **outil personnel** : ne le mets **pas** dans le dépôt (le sujet ne demande pas ce test).

```bash
mkdir -p ~/tp-react/outils && cd ~/tp-react/outils
npm init -y
npm i -D @playwright/test@^1.66.0
npx playwright install chromium
```

### `~/tp-react/outils/playwright.config.ts`

````ts
import { defineConfig, devices } from '@playwright/test'

// Contrôle visuel local (non versionné) : captures à date fixe, comparées à celles de référence.
// Le front doit tourner (npm run dev dans frontends/parking).
export default defineConfig({
  testDir: '.',
  testMatch: 'visual.spec.ts',
  workers: 1,
  reporter: 'list',
  snapshotPathTemplate: '{testDir}/captures/{arg}{ext}',
  expect: { toHaveScreenshot: { maxDiffPixels: 0, animations: 'disabled', caret: 'hide' } },
  use: { baseURL: 'http://localhost:5127', locale: 'fr-FR', timezoneId: 'Europe/Paris', ...devices['Desktop Chrome'] },
})
````

### `~/tp-react/outils/visual.spec.ts`

Capture 11 écrans : connexion, erreur de connexion, places du jour (avec ma réservation, jour non ouvré, jour avec places libres, après réservation), ma place (titulaire, avec un jour coché, sans place), administration, erreur de validation. Il utilise les comptes du bouchon (`alice123`, `hugo123`, `admin123`) : il ne fonctionne donc que **jusqu'à l'étape 10**.

````ts
import { expect, test, type Page } from '@playwright/test'

// samedi 12/12/2026 : l'onglet « aujourd'hui » est un jour non ouvré, les jours suivants sont fixes.
// setFixedTime fige seulement la date : les délais simulés du bouchon (setTimeout) continuent de s'écouler.
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-12T10:00:00+01:00'))
})

async function login(page: Page, email: string, password: string) {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe').fill(password)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByRole('heading', { name: 'Places du jour', level: 1 })).toBeVisible()
  await expect(page.getByText('Chargement…')).toHaveCount(0)
}
const shot = (page: Page, name: string) => expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true })
const idle = (page: Page) => expect(page.getByText('Chargement…')).toHaveCount(0)

test('connexion', async ({ page }) => {
  await page.goto('/login')
  await shot(page, '01-login')
  await page.getByLabel('Email').fill('alice@example.com')
  await page.getByLabel('Mot de passe').fill('faux')
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByText('Email ou mot de passe incorrect')).toBeVisible()
  await shot(page, '02-login-error')
})

test('places du jour', async ({ page }) => {
  await login(page, 'alice@example.com', 'alice123')
  await shot(page, '03-day-mine')
  await page.getByRole('tab').nth(0).click()
  await expect(page.getByText('Jour non ouvré.')).toBeVisible()
  await shot(page, '04-day-weekend')
  await page.getByRole('tab').nth(2).click()
  await idle(page)
  await expect(page.getByRole('button', { name: 'Réserver' }).first()).toBeVisible()
  await shot(page, '05-day-free')
  await page.getByRole('button', { name: 'Réserver' }).last().click()
  await expect(page.getByText(/réservée\.$/)).toBeVisible()
  await idle(page)
  await shot(page, '06-day-booked')
})

test('ma place (titulaire)', async ({ page }) => {
  await login(page, 'hugo@example.com', 'hugo123')
  await page.getByRole('link', { name: 'Ma place' }).click()
  await expect(page.getByText('Vous êtes titulaire')).toBeVisible()
  await shot(page, '07-myspot-holder')
  await page.getByRole('checkbox').nth(1).check()
  await shot(page, '08-myspot-selected')
})

test('ma place (sans place)', async ({ page }) => {
  await login(page, 'alice@example.com', 'alice123')
  await page.getByRole('link', { name: 'Ma place' }).click()
  await expect(page.getByRole('heading', { name: 'Mes réservations' })).toBeVisible()
  await shot(page, '09-myspot-booker')
})

test('administration', async ({ page }) => {
  await login(page, 'admin@example.com', 'admin123')
  await page.getByRole('link', { name: 'Administration' }).click()
  await expect(page.getByRole('progressbar')).toHaveCount(5)
  await expect(page.getByRole('combobox', { name: 'Titulaire de A-01' })).toHaveValue(/.+/)
  await shot(page, '10-admin')
  await page.getByPlaceholder('Numéro (ex. C-01)').fill('??')
  await page.getByPlaceholder('Niveau').fill('Sous-sol')
  await page.getByRole('button', { name: 'Ajouter' }).click()
  await expect(page.getByText(/format/)).toBeVisible()
  await shot(page, '11-admin-error')
})
````

### Comment l'utiliser

- À la fin de l'**étape 3**, front lancé (`npm run dev` dans `frontends/parking`) : `cd ~/tp-react/outils && npx playwright test --update-snapshots` crée les captures de **référence** dans `captures/`. Relance ensuite `npx playwright test` : **attendu** `5 passed` (deux captures du même état sont identiques).
- Après **chaque étape de 5 à 10**, front lancé : `npx playwright test`. **Attendu** : `5 passed`. Un échec affiche le nombre de pixels différents et écrit dans `test-results/` l'image attendue, l'image obtenue et leur différence : trouve la règle CSS qui a bougé et corrige **avant** de commiter. Ne relance jamais `--update-snapshots` après l'étape 3.

---

# Partie B — Les 15 étapes

Toutes les commandes `npm` se lancent dans `~/tp-react/mon-depot/frontends/parking`, avec `nvm use` fait. Les commandes `git` peuvent se lancer de n'importe où dans le dépôt.

**Comment lire les blocs de code :**

- **nouveau** : crée le fichier avec exactement ce contenu ;
- **remplace entièrement** : le fichier existe déjà, remplace tout son contenu ;
- **modification (diff)** : retire les lignes qui commencent par `-` et ajoute celles qui commencent par `+`. Les autres lignes servent de repère et ne changent pas. Les lignes `@@ … @@` indiquent où se trouve le passage (numéros de ligne avant / après) ;
- **à supprimer** : supprime le fichier.

`package-lock.json` n'est jamais donné : il est mis à jour par les commandes `npm i` de chaque étape.

---

## Étape 1 — Importer le backend et le front fourni

**Objectif** : versionner le backend et le front attribué **tels qu'ils sont fournis**, pour avoir un point de départ et pouvoir toujours comparer avant et après.

```bash
cd ~/tp-react/mon-depot
cp -a ~/tp-react/source/.gitignore ~/tp-react/source/README.md ~/tp-react/source/backend .
mkdir frontends && cp -a ~/tp-react/source/frontends/parking frontends/
cd frontends/parking
nvm use
npm ci
npm run dev        # http://localhost:5127
```

- `backend/.env` est copié mais **ignoré** par le `.gitignore` racine : il ne part pas dans l'historique.
- Le commit d'origine ne contenait pas `backend/src/test/resources` (oubli sans conséquence : ce dossier ne sert qu'aux tests Java du backend). Tu peux le garder.

Fais le tour de l'application avec les comptes de démonstration affichés sur la page de connexion (bouton « Utiliser ») : Alice (sans place) réserve une place libre, Hugo (titulaire) libère sa place, l'admin attribue les places. Puis lis le code pour repérer ce qu'il faut changer :

- `src/pages/*.tsx` : tout est dans les pages, avec des `className` partout ;
- `src/styles/main.scss` : une feuille unique de 835 lignes, qui contient le gabarit commun aux 56 fronts (beaucoup de classes inutilisées ici) ;
- `src/mocks/api.ts` : l'API bouchonnée, qui reproduit les routes, les règles métier et le format d'erreur du backend ;
- `src/App.tsx` : contexte d'authentification, en-tête, routes, tout dans un fichier.

**Vérifier** : `npm run build` se termine par `✓ built in …`.

**Commiter et pousser :**

```bash
git add -A
git commit -m "chore: repo setup"
git push -u origin main
```

---

## Étape 2 — Tests E2E Playwright sur les bouchons

**Objectif** : poser un **filet de sécurité** avant de toucher au code. Treize tests de bout en bout décrivent le comportement de l'application bouchonnée : connexion, gardes de route, réservation, libération, administration.

**Pourquoi maintenant ?** Tout le refactoring qui suit (étapes 3 à 10) doit garder le même comportement. Ces tests le vérifient à chaque étape, sans backend : les bouchons suffisent.

```bash
npm i -D @playwright/test@^1.66.0 @types/node@^26.6.12
npx playwright install chromium
```

Puis applique les fichiers ci-dessous. `package.json` reçoit les scripts `e2e`, `e2e:ui` et `e2e:report`. `@types/node` sert au typage de `playwright.config.ts` (lecture de `process.env`).

Le `.gitignore` racine ne change pas vraiment : le commit d'origine n'a retiré que le saut de ligne final. Le `.gitignore` du front, lui, ignore les sorties de Playwright (`test-results`, `playwright-report`).

#### `.gitignore` — remplace entièrement

````text
.env
**/target/
**/node_modules/
**/dist/
.idea/
*.iml
.DS_Store
````

#### `frontends/parking/.gitignore` — remplace entièrement

````text
node_modules
dist
test-results
playwright-report
````

#### `frontends/parking/e2e/admin.spec.ts` — nouveau

````ts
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
````

#### `frontends/parking/e2e/auth.spec.ts` — nouveau

````ts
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
````

#### `frontends/parking/e2e/booking.spec.ts` — nouveau

````ts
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
````

#### `frontends/parking/e2e/helpers.ts` — nouveau

````ts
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
````

#### `frontends/parking/e2e/holder.spec.ts` — nouveau

````ts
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
````

#### `frontends/parking/e2e/tsconfig.json` — nouveau

````json
{
  "extends": "../tsconfig.json",
  "compilerOptions": { "types": ["node"], "noEmit": true },
  "include": ["./**/*.ts", "../playwright.config.ts"]
}
````

#### `frontends/parking/package.json` — remplace entièrement

````json
{
  "name": "parking",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint:styles": "sass --no-source-map src/styles/main.scss > /dev/null",
    "e2e": "playwright test",
    "e2e:ui": "playwright test --ui",
    "e2e:report": "playwright show-report"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router": "^8.5.3"
  },
  "devDependencies": {
    "@playwright/test": "^1.66.0",
    "@types/node": "^26.6.12",
    "@types/react": "^19.3.1",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "sass": "^1.81.0",
    "typescript": "~5.6.3",
    "vite": "^8.3.8"
  }
}
````

#### `frontends/parking/playwright.config.ts` — nouveau

````ts
import { defineConfig, devices } from '@playwright/test'

const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:5127'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    locale: 'fr-FR',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'npm run dev',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
})
````


**Vérifier** : `npm run e2e` → **13 passed**. Playwright démarre lui-même `npm run dev` (arrête le tien avant, ou laisse-le : `reuseExistingServer` le réutilise).

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
feat: tests: setup playwright and e2e tests
EOF
git push
```

---

## Étape 3 — Réorganiser en app/, features/ et lib/

**Objectif** : sortir de `App.tsx` ce qui n'est pas du routage, et poser la structure du projet :

- `src/app/` : la coquille de l'application (`App.tsx` pour les routes, `AppLayout.tsx` pour l'en-tête) ;
- `src/features/auth/` : le contexte d'authentification (`AuthProvider`, `useAuth`, `useUser`) et la garde de route `RequireAuth` ;
- `src/lib/dates.ts` : les calculs de dates, sortis du bouchon et des pages ;
- l'alias **`@/`** pour `src/` (`tsconfig.json` et `vite.config.ts`), qui remplace les `../../`.

**Pourquoi maintenant ?** C'est un déplacement de code pur, sans changement de comportement ni de rendu : les tests de l'étape 2 le prouvent. La suite (étapes 4 à 15) prolonge cette structure : `features/parking`, `features/users`, `lib/api`, `lib/hooks`.

#### `frontends/parking/src/App.tsx` — à supprimer

#### `frontends/parking/src/app/App.tsx` — nouveau

````tsx
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider'
import { RequireAuth } from '@/features/auth/RequireAuth'
import DayPage from '@/pages/DayPage'
import LoginPage from '@/pages/LoginPage'
import MySpotPage from '@/pages/MySpotPage'
import ParkingAdminPage from '@/pages/ParkingAdminPage'
import { AppLayout } from './AppLayout'


// Routes
function AppRoutes() {
  const { user } = useAuth()
  return (
    <AppLayout>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/" element={<RequireAuth><DayPage /></RequireAuth>} />
        <Route path="/me" element={<RequireAuth><MySpotPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth admin><ParkingAdminPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </AppLayout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
````

#### `frontends/parking/src/app/AppLayout.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { useAuth } from '@/features/auth/AuthProvider'

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">Parking d'entreprise</div>
        <nav className="app-header__nav">
          <NavLink to="/" end>Places du jour</NavLink>
          <NavLink to="/me">Ma place</NavLink>
          {user.role === 'ADMIN' && <NavLink to="/admin">Administration</NavLink>}
        </nav>
        <div className="app-header__user">
          <span className="app-header__name">{user.displayName}</span>
          {user.role === 'ADMIN' && <span className="badge badge--accent">admin</span>}
          <button className="btn btn--ghost btn--small" onClick={logout}>Déconnexion</button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}
````

#### `frontends/parking/src/features/auth/AuthProvider.tsx` — nouveau

````tsx
import { createContext, useContext, useState, type ReactNode } from 'react'
import { mockApi, type UserDto } from '@/mocks/api'

interface AuthContextValue {
  user: UserDto | null
  login: (user: UserDto) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  login: () => undefined,
  logout: () => undefined,
})

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}

export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée, pas de user connecté')
  return user
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)
  const value: AuthContextValue = {
    user,
    login: setUser,
    logout: () => {
      mockApi.logout()
      setUser(null)
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
````

#### `frontends/parking/src/features/auth/RequireAuth.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from './AuthProvider'

export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return <>{children}</>
}
````

#### `frontends/parking/src/lib/dates.ts` — nouveau

````ts
export function nextWorkingDays(n: number, from = new Date()): string[] {
  const out: string[] = []
  const d = new Date(from)
  d.setHours(12, 0, 0, 0)
  while (out.length < n) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0 && d.getDay() !== 6) {
      const pad = (x: number) => String(x).padStart(2, '0')
      out.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`)
    }
  }
  return out
}

const parseDay = (isoDate: string) => new Date(`${isoDate}T12:00:00`)

export const formatDayShort = (isoDate: string) =>
  parseDay(isoDate).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })

export const formatDayLong = (isoDate: string) =>
  parseDay(isoDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
````

#### `frontends/parking/src/main.tsx` — remplace entièrement

````tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/app/App'
import './styles/main.scss'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
````

#### `frontends/parking/src/mocks/api.ts` — modification (diff)

````diff
@@ -197,8 +197,6 @@ void addDays; void requireAdmin; void isAdmin; void nameOf; void summary; void u
 // ======================================================================
 import { bookings, releases, spots, type SpotRecord } from './data'
 
-export { nextWorkingDays } from './data'
-
 export type SpotState = 'HOLDER' | 'RELEASED' | 'FREE' | 'BOOKED'
 
 export interface SpotDayDto {
````

#### `frontends/parking/src/mocks/data.ts` — modification (diff)

````diff
@@ -1,4 +1,6 @@
 // Données de démonstration, chargées en mémoire au démarrage de l'application.
+
+import { nextWorkingDays } from '@/lib/dates'
 import type { Role } from './api'
 
 export interface MockUser {
@@ -36,21 +38,6 @@ export const spots: SpotRecord[] = [
   { id: 's-b2', number: 'B-02', level: 'Sous-sol -2', holderId: null },
 ]
 
-/** Prochains jours ouvrés (sans gestion des jours fériés dans le bouchon). */
-export function nextWorkingDays(n: number, from = new Date()): string[] {
-  const out: string[] = []
-  const d = new Date(from)
-  d.setHours(12, 0, 0, 0)
-  while (out.length < n) {
-    d.setDate(d.getDate() + 1)
-    if (d.getDay() !== 0 && d.getDay() !== 6) {
-      const pad = (x: number) => String(x).padStart(2, '0')
-      out.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`)
-    }
-  }
-  return out
-}
-
 const [d1, d2, d3] = nextWorkingDays(3)
 
 export const releases: { spotId: string; day: string }[] = [
````

#### `frontends/parking/src/pages/DayPage.tsx` — modification (diff)

````diff
@@ -1,5 +1,6 @@
 import { useEffect, useState } from 'react'
-import { mockApi, nextWorkingDays, type ApiError, type DayDto, type SpotState } from '../mocks/api'
+import { formatDayShort, nextWorkingDays } from '@/lib/dates'
+import { mockApi, type ApiError, type DayDto, type SpotState } from '@/mocks/api'
 
 const LABELS: Record<SpotState, string> = { HOLDER: 'Titulaire présent', RELEASED: 'Libérée', FREE: 'Libre', BOOKED: 'Réservée' }
 
@@ -42,7 +43,7 @@ export default function DayPage() {
       <div className="row filters" role="tablist" aria-label="Jour">
         {days.map((d) => (
           <button key={d} role="tab" aria-selected={d === date} className={`btn btn--small${d === date ? ' btn--primary' : ''}`} onClick={() => setDate(d)}>
-            {new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
+            {formatDayShort(d)}
           </button>
         ))}
       </div>
````

#### `frontends/parking/src/pages/LoginPage.tsx` — modification (diff)

````diff
@@ -1,7 +1,8 @@
 import { useState, type FormEvent } from 'react'
 import { useNavigate } from 'react-router'
-import { useAuth } from '../App'
-import { mockApi, type ApiError } from '../mocks/api'
+import { useAuth } from '@/features/auth/AuthProvider'
+import { mockApi, type ApiError } from '@/mocks/api'
+
 
 export default function LoginPage() {
   const { login } = useAuth()
````

#### `frontends/parking/src/pages/MySpotPage.tsx` — modification (diff)

````diff
@@ -1,7 +1,6 @@
 import { useEffect, useState } from 'react'
-import { mockApi, nextWorkingDays, type ApiError, type MeDto } from '../mocks/api'
-
-const label = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
+import { formatDayLong, nextWorkingDays } from '@/lib/dates'
+import { mockApi, type ApiError, type MeDto } from '@/mocks/api'
 
 export default function MySpotPage() {
   const [me, setMe] = useState<MeDto | null>(null)
@@ -43,13 +42,13 @@ export default function MySpotPage() {
                 <label key={d} className={`release-day${isReleased ? ' release-day--released' : ''}${taken ? ' release-day--taken' : ''}`}>
                   {isReleased ? (
                     <>
-                      <span>{label(d)}</span>
+                      <span>{formatDayLong(d)}</span>
                       {taken ? <span className="small">réservée par un collègue</span> : <button type="button" className="btn btn--ghost btn--small" onClick={() => run(() => mockApi.takeBack(d))}>Reprendre</button>}
                     </>
                   ) : (
                     <>
                       <input type="checkbox" checked={selected.includes(d)} onChange={(e) => setSelected(e.target.checked ? [...selected, d] : selected.filter((x) => x !== d))} />
-                      <span>{label(d)}</span>
+                      <span>{formatDayLong(d)}</span>
                     </>
                   )}
                 </label>
@@ -67,7 +66,7 @@ export default function MySpotPage() {
           <ul className="stack stack--small">
             {me.bookings.map((b) => (
               <li key={b.id} className="card row row--between">
-                <span>{label(b.day)} — place <strong>{b.spotNumber}</strong> ({b.level})</span>
+                <span>{formatDayLong(b.day)} — place <strong>{b.spotNumber}</strong> ({b.level})</span>
                 <button className="btn btn--ghost btn--small" onClick={() => run(() => mockApi.cancel(b.day))}>Annuler</button>
               </li>
             ))}
````

#### `frontends/parking/tsconfig.json` — remplace entièrement

````json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowImportingTsExtensions": false,
    "noEmit": true,
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.tsbuildinfo",
    "paths": {
  "@/*": ["./src/*"]
}
    
  },
  "include": [
    "src",
    "vite.config.ts"
  ]
}
````

#### `frontends/parking/vite.config.ts` — remplace entièrement

````ts
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5127 },
  preview: { port: 5127 },
})
````


**Vérifier** : `npm run build`, puis `npm run e2e` → **13 passed**.

**Capturer la référence visuelle** : front lancé (`npm run dev`), suis [A.5](#a5-loutil-de-comparaison-visuelle-hors-dépôt) (`npx playwright test --update-snapshots` dans `~/tp-react/outils`, puis `npx playwright test` → `5 passed`).

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
refactored app.tsx into app/ and features/
EOF
git push
```

---

## Étape 4 — Mettre en place Storybook

**Objectif** : installer Storybook **avant** d'écrire le premier composant, pour que chacun soit développé, documenté et montré dans tous ses cas dès sa création.

**Pourquoi Storybook 10 et pas 11 ?** Storybook 11 exige TypeScript ≥ 5.9, alors que le projet est en 5.6. Passer à la 11 obligerait à changer la stack. N'utilise donc **pas** `npm create storybook@latest` : il installerait la 11 et ajouterait des fichiers d'exemple.

```bash
npm i -D storybook@^10.6.10 @storybook/react-vite@^10.6.10 @storybook/addon-docs@^10.6.10
```

- `.storybook/main.ts` : les stories sont rangées à côté de leur composant (`src/**/*.stories.tsx`) ; `addon-docs` génère pour chaque composant une page de documentation (le contrat des props).
- `.storybook/preview.ts` : charge les styles globaux. Le builder Vite de Storybook relit `vite.config.ts` : l'alias `@/` y fonctionne aussi.
- `storybook-static/` (le build) est ignoré par Git et par Docker.

#### `frontends/parking/.dockerignore` — remplace entièrement

````text
node_modules
dist
storybook-static
docker-compose.yml
````

#### `frontends/parking/.gitignore` — remplace entièrement

````text
node_modules
dist
storybook-static
test-results
playwright-report
````

#### `frontends/parking/.storybook/main.ts` — nouveau

````ts
import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  // Chaque composant est autoporteur : ses stories sont rangées à côté de lui.
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs'],
  core: { disableTelemetry: true },
}

export default config
````

#### `frontends/parking/.storybook/preview.ts` — nouveau

````ts
import type { Preview } from '@storybook/react-vite'
// Styles globaux (reset, typographie) : les styles propres à chaque composant sont importés par le composant lui-même.
import '../src/styles/main.scss'

const preview: Preview = {
  // Page de documentation générée pour chaque composant (props = contrat d'utilisation).
  tags: ['autodocs'],
  parameters: {
    controls: { expanded: true },
  },
}

export default preview
````

#### `frontends/parking/package.json` — remplace entièrement

````json
{
  "name": "parking",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint:styles": "sass --no-source-map src/styles/main.scss > /dev/null",
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build",
    "e2e": "playwright test",
    "e2e:ui": "playwright test --ui",
    "e2e:report": "playwright show-report"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router": "^8.5.3"
  },
  "devDependencies": {
    "@playwright/test": "^1.66.0",
    "@storybook/addon-docs": "^10.6.10",
    "@storybook/react-vite": "^10.6.10",
    "@types/node": "^26.6.12",
    "@types/react": "^19.3.1",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "sass": "^1.81.0",
    "storybook": "^10.6.10",
    "typescript": "~5.6.3",
    "vite": "^8.3.8"
  }
}
````


**Vérifier** : `npm run build-storybook` se termine sans erreur (il n'y a encore aucune story : c'est normal). `npm run storybook` ouvre http://localhost:6006. `npm run e2e` → 13 passed.

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
chore: mise en place de Storybook

Storybook 10 (builder Vite) : la version 11 exige TypeScript >= 5.9,
la 10 garde la stack actuelle (TypeScript 5.6) intacte.
- stories rangées à côté de leur composant (src/**/*.stories.tsx)
- addon-docs : page de doc générée (contrat des props) pour chaque composant
- styles globaux chargés dans preview.ts ; l'alias @/ de vite.config.ts
  est repris tel quel par Storybook
- scripts npm run storybook / build-storybook
EOF
git push
```

---

## Étape 5 — Extraire les design tokens, supprimer le CSS mort

**Objectif** : préparer le découpage du CSS par composant.

1. Les variables (couleurs, typographie, espacements, rayons, ombres, point de rupture) et le mixin `narrow` sortent de `main.scss` vers **`src/styles/_tokens.scss`**. Ce fichier ne produit aucune règle : chaque composant pourra l'importer avec `@use` sans dupliquer de CSS.
2. Les règles qu'**aucun écran n'utilise** sont supprimées. Pour chaque classe, vérifie avec `grep -rn "nom-de-classe" src` qu'elle n'apparaît dans aucun `.tsx`. Disparaissent ainsi `.toolbar`, `.form-grid`, `.table-wrap`, `.card--link/__title/__meta`, `.btn--danger`, `.row--end`, `.pagination`, `.kpi(s)`, `.back-link`, `dl.details`, `.nowrap`, `.danger-text`, `.success-text`, les variantes inutilisées de `.badge`, `.alert` et `progress`, et celles de `.field` (`textarea`, `select`, `__error`, `__hint`, `--inline`). Certaines reviendront plus tard, **avec** le composant qui en a besoin (Button `danger`, Pagination, erreurs de Field à l'étape 13).
3. `lint:styles` compile désormais **tous** les `.scss` de `src` (`sass src:node_modules/.cache/lint-styles`), pour couvrir les styles des futurs composants.

#### `frontends/parking/package.json` — remplace entièrement

````json
{
  "name": "parking",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint:styles": "sass --no-source-map src:node_modules/.cache/lint-styles",
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build",
    "e2e": "playwright test",
    "e2e:ui": "playwright test --ui",
    "e2e:report": "playwright show-report"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router": "^8.5.3"
  },
  "devDependencies": {
    "@playwright/test": "^1.66.0",
    "@storybook/addon-docs": "^10.6.10",
    "@storybook/react-vite": "^10.6.10",
    "@types/node": "^26.6.12",
    "@types/react": "^19.3.1",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "sass": "^1.81.0",
    "storybook": "^10.6.10",
    "typescript": "~5.6.3",
    "vite": "^8.3.8"
  }
}
````

#### `frontends/parking/src/styles/_tokens.scss` — nouveau

````scss
// ==========================================================================
// Design tokens : couleurs, typographie, espacements, rayons, ombres, points de rupture.
// Partagés par tous les composants : `@use '<chemin>/styles/tokens' as *;`
// Ce fichier ne produit aucune règle CSS (variables et mixins uniquement).
// ==========================================================================

@use 'sass:color';

// ---------- Couleurs ----------

$accent: #1d4ed8;
$accent-dark: color.adjust($accent, $lightness: -8%);
$accent-soft: color.mix($accent, #ffffff, 12%);

$text: #172033;
$text-muted: #5d667a;
$bg: #f6f7fb;
$surface: #ffffff;
$border: #e3e6ee;

$success: #15803d;
$success-soft: #e7f6ec;
$warning: #a16207;
$warning-soft: #fdf6e3;
$danger: #b91c1c;
$danger-soft: #fdecec;
$info: #1d4ed8;
$info-soft: #e8efff;

// ---------- Typographie ----------

$font: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
$mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

// ---------- Espacements ----------

$space-1: 0.25rem;
$space-2: 0.5rem;
$space-3: 0.75rem;
$space-4: 1rem;
$space-5: 1.5rem;
$space-6: 2rem;

// ---------- Formes ----------

$radius: 10px;
$radius-small: 6px;
$shadow: 0 1px 2px rgba(23, 32, 51, 0.06), 0 4px 16px rgba(23, 32, 51, 0.06);

// ---------- Points de rupture ----------

$breakpoint: 720px;

@mixin narrow {
  @media (max-width: $breakpoint) {
    @content;
  }
}
````

#### `frontends/parking/src/styles/main.scss` — modification (diff)

````diff
@@ -1,52 +1,11 @@
 // ==========================================================================
-// Parking d'entreprise — feuille de style unique, écrite à la main
-// Ordre : variables, reset, mise en page, éléments communs, puis une section par page.
+// Parking d'entreprise — styles globaux.
+// Les variables (couleurs, espacements…) sont dans _tokens.scss.
+// Ordre : reset, mise en page, éléments communs, puis une section par page.
 // ==========================================================================
 
 @use 'sass:color';
-
-// ---------- Variables ----------
-
-$accent: #1d4ed8;
-$accent-dark: color.adjust($accent, $lightness: -8%);
-$accent-soft: color.mix($accent, #ffffff, 12%);
-
-$text: #172033;
-$text-muted: #5d667a;
-$bg: #f6f7fb;
-$surface: #ffffff;
-$border: #e3e6ee;
-
-$success: #15803d;
-$success-soft: #e7f6ec;
-$warning: #a16207;
-$warning-soft: #fdf6e3;
-$danger: #b91c1c;
-$danger-soft: #fdecec;
-$info: #1d4ed8;
-$info-soft: #e8efff;
-
-$font: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
-$mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
-
-$space-1: 0.25rem;
-$space-2: 0.5rem;
-$space-3: 0.75rem;
-$space-4: 1rem;
-$space-5: 1.5rem;
-$space-6: 2rem;
-
-$radius: 10px;
-$radius-small: 6px;
-$shadow: 0 1px 2px rgba(23, 32, 51, 0.06), 0 4px 16px rgba(23, 32, 51, 0.06);
-
-$breakpoint: 720px;
-
-@mixin narrow {
-  @media (max-width: $breakpoint) {
-    @content;
-  }
-}
+@use 'tokens' as *;
 
 // ---------- Reset ----------
 
@@ -214,10 +173,6 @@ ul {
   &--between {
     justify-content: space-between;
   }
-
-  &--end {
-    justify-content: flex-end;
-  }
 }
 
 .grid {
@@ -234,18 +189,6 @@ ul {
   }
 }
 
-.toolbar {
-  display: flex;
-  gap: $space-3;
-  align-items: flex-end;
-  flex-wrap: wrap;
-  margin-bottom: $space-5;
-
-  .field {
-    min-width: 160px;
-  }
-}
-
 .section {
   margin-top: $space-6;
 
@@ -262,28 +205,6 @@ ul {
   border-radius: $radius;
   box-shadow: $shadow;
   padding: $space-5;
-
-  &--link {
-    text-decoration: none;
-    color: inherit;
-    display: block;
-    transition: border-color 0.15s, transform 0.15s;
-
-    &:hover {
-      border-color: $accent;
-      transform: translateY(-1px);
-    }
-  }
-
-  &__title {
-    font-weight: 600;
-    margin-bottom: $space-2;
-  }
-
-  &__meta {
-    color: $text-muted;
-    font-size: 0.875rem;
-  }
 }
 
 .btn {
@@ -321,15 +242,6 @@ ul {
     }
   }
 
-  &--danger {
-    color: $danger;
-
-    &:hover:not(:disabled) {
-      border-color: $danger;
-      background: $danger-soft;
-    }
-  }
-
   &--ghost {
     background: transparent;
   }
@@ -351,9 +263,7 @@ ul {
     color: $text-muted;
   }
 
-  input,
-  select,
-  textarea {
+  input {
     padding: $space-2 $space-3;
     border: 1px solid $border;
     border-radius: $radius-small;
@@ -365,49 +275,6 @@ ul {
       border-color: $accent;
     }
   }
-
-  textarea {
-    min-height: 90px;
-    resize: vertical;
-  }
-
-  &__error {
-    color: $danger;
-    font-size: 0.8rem;
-  }
-
-  &__hint {
-    color: $text-muted;
-    font-size: 0.8rem;
-  }
-
-  &--inline {
-    flex-direction: row;
-    align-items: center;
-    gap: $space-2;
-
-    input {
-      width: auto;
-    }
-  }
-}
-
-.form-grid {
-  display: grid;
-  grid-template-columns: repeat(2, minmax(0, 1fr));
-  gap: $space-4;
-
-  .full {
-    grid-column: 1 / -1;
-  }
-
-  @include narrow {
-    grid-template-columns: 1fr;
-  }
-}
-
-.table-wrap {
-  overflow-x: auto;
 }
 
 .table {
@@ -465,26 +332,6 @@ ul {
     background: $accent-soft;
     color: $accent-dark;
   }
-
-  &--success {
-    background: $success-soft;
-    color: $success;
-  }
-
-  &--warning {
-    background: $warning-soft;
-    color: $warning;
-  }
-
-  &--danger {
-    background: $danger-soft;
-    color: $danger;
-  }
-
-  &--info {
-    background: $info-soft;
-    color: $info;
-  }
 }
 
 .alert {
@@ -510,12 +357,6 @@ ul {
     border-color: color.adjust($info, $lightness: 40%);
     color: $info;
   }
-
-  &--warning {
-    background: $warning-soft;
-    border-color: color.adjust($warning, $lightness: 45%);
-    color: $warning;
-  }
 }
 
 .loading {
@@ -579,44 +420,6 @@ progress.progress {
     background: $accent;
     border-radius: 999px;
   }
-
-  &--success {
-    color: $success;
-
-    &::-webkit-progress-value {
-      background: $success;
-    }
-
-    &::-moz-progress-bar {
-      background: $success;
-    }
-  }
-
-  &--danger {
-    color: $danger;
-
-    &::-webkit-progress-value {
-      background: $danger;
-    }
-
-    &::-moz-progress-bar {
-      background: $danger;
-    }
-  }
-
-  &--thick {
-    height: 14px;
-  }
-}
-
-.pagination {
-  display: flex;
-  align-items: center;
-  justify-content: center;
-  gap: $space-3;
-  margin-top: $space-5;
-  color: $text-muted;
-  font-size: 0.9rem;
 }
 
 .muted {
@@ -631,33 +434,6 @@ progress.progress {
   font-weight: 600;
 }
 
-.nowrap {
-  white-space: nowrap;
-}
-
-.danger-text {
-  color: $danger;
-}
-
-.success-text {
-  color: $success;
-}
-
-dl.details {
-  display: grid;
-  grid-template-columns: max-content 1fr;
-  gap: $space-2 $space-5;
-  margin: 0;
-
-  dt {
-    color: $text-muted;
-  }
-
-  dd {
-    margin: 0;
-  }
-}
-
 // ---------- Page : Connexion ----------
 
 .login {
@@ -702,50 +478,12 @@ dl.details {
   margin: 0 auto;
 }
 
-.back-link {
-  display: inline-block;
-  margin-bottom: $space-4;
-  text-decoration: none;
-  color: $text-muted;
-
-  &:hover {
-    color: $accent;
-  }
-}
-
-
 .num {
   text-align: right;
   font-variant-numeric: tabular-nums;
   white-space: nowrap;
 }
 
-.kpis {
-  display: grid;
-  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
-  gap: $space-4;
-  margin-bottom: $space-5;
-}
-
-.kpi {
-  background: $surface;
-  border: 1px solid $border;
-  border-radius: $radius;
-  box-shadow: $shadow;
-  padding: $space-4;
-
-  &__value {
-    font-size: 1.6rem;
-    font-weight: 700;
-    color: $accent-dark;
-  }
-
-  &__label {
-    color: $text-muted;
-    font-size: 0.85rem;
-  }
-}
-
 // ---------- Page : Places du jour ----------
 
 .parking {
````


**Vérifier :**

- `npm run build`, `npm run lint:styles`, `npm run build-storybook` ;
- `npm run e2e` → 13 passed ;
- comparaison visuelle ([A.5](#a5-loutil-de-comparaison-visuelle-hors-dépôt)) : `npx playwright test` dans `~/tp-react/outils` → **5 passed**.

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
refactor(styles): extraction des design tokens et suppression du CSS mort

- couleurs, typographie, espacements, rayons, ombres et point de rupture
  sortent de la feuille unique vers styles/_tokens.scss (aucune règle
  émise), réutilisable par chaque composant avec @use
- suppression des règles qu'aucun écran n'utilise : .toolbar, .form-grid,
  .table-wrap, .card--link/__title/__meta, .btn--danger, .row--end,
  .pagination, .kpi(s), .back-link, dl.details, .nowrap, .danger-text,
  .success-text, variantes inutilisées de .badge, .alert, progress et
  .field (textarea, select, __error, __hint, --inline)
- lint:styles compile désormais tous les .scss de src (et plus seulement
  main.scss), pour couvrir les styles des futurs composants

Rendu vérifié identique (captures à date fixe, 0 pixel d'écart) et
tests E2E existants au vert.
EOF
git push
```

---

## Étapes 6 à 10 — La bibliothèque de composants

Les cinq étapes suivantes créent la bibliothèque **par familles**. Chaque étape suit la même méthode :

1. créer les composants, chacun dans **son dossier** : `Composant.tsx`, `Composant.scss` (importé par le composant lui-même) et `Composant.stories.tsx` (un export par cas : variantes, vide, désactivé, en erreur…) ;
2. **déplacer** les règles CSS correspondantes de `main.scss` vers le `.scss` du composant, **sans les modifier** (c'est ce qui garantit le même rendu) ;
3. migrer les pages pour qu'elles utilisent ces composants à la place des `className` ;
4. vérifier : `npm run build`, `npm run lint:styles`, `npm run build-storybook`, `npm run e2e` (13 passed) et la **comparaison visuelle** (5 passed, 0 pixel d'écart).

Règles de conception, à respecter partout :

- **Les composants n'acceptent ni `className` ni `style`.** Quand un composant reprend les attributs natifs d'une balise, on les retire avec `Omit<…, 'className' | 'style'>`. Une page ne peut donc pas « corriger » un style localement : toute l'apparence passe par des props d'**intention** (`variant="primary"`, `tone="muted"`, `size="small"`).
- **Props typées et commentées** (JSDoc) : l'onglet *Docs* de Storybook les affiche comme le contrat du composant.
- `components/ui` : composants génériques, sans aucune notion de parking. `components/layout` : gabarits d'écran. `features/parking/components` : composants métier.
- Imports TypeScript avec `@/…` ; dans les `.scss`, chemins **relatifs** (`@use '../../../styles/tokens' as *;`), car `npm run lint:styles` lance Sass seul, sans l'alias de Vite.
- `lib/cx.ts` compose les noms de classes (`cx('btn', small && 'btn--small')`).

Ne crée que les composants **dont une page a besoin** : par exemple pas de `Checkbox` générique avant l'étape 13 (les cases de « Ma place » font partie d'un composant métier), pas de variante `danger` avant qu'un bouton « Supprimer » existe.

---

## Étape 6 — Composants de base

**Objectif** : Button, Badge, Alert, Loader, Text, EmptyState.

- **Button** : `variant` (default, primary, ghost), `size` ; accepte les attributs natifs (`onClick`, `disabled`, `role`, `aria-*`) sauf `className` / `style` ; `type="button"` par défaut.
- **Badge** : `tone` (neutral, accent).
- **Alert** : `tone` (error, success, info) et `action` facultative à droite (le bouton « Annuler » de « Vous avez la place A-01 ce jour-là »). `role="alert"` pour les erreurs, `role="status"` sinon.
- **Loader** : indicateur annoncé aux lecteurs d'écran (`role="status"`).
- **Text** : `as` (p, span, div), `tone` (muted), `size` (small), `strong`.
- **EmptyState** : encadré pointillé (« Jour non ouvré. »).

`main.tsx` charge désormais `main.scss` **avant** `App` : le reset passe avant les styles des composants, comme dans la feuille d'origine. Sinon, à spécificité égale, le reset écraserait les composants.

L'en-tête (`src/app/AppLayout.tsx`) utilise déjà Badge et Button. Le bloc des comptes de démonstration de la page de connexion garde ses classes `login__demo`, `table` : il disparaît à l'étape 11.

#### `frontends/parking/src/app/AppLayout.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Badge, Button } from '@/components/ui'
import { useAuth } from '@/features/auth/AuthProvider'

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">Parking d'entreprise</div>
        <nav className="app-header__nav">
          <NavLink to="/" end>Places du jour</NavLink>
          <NavLink to="/me">Ma place</NavLink>
          {user.role === 'ADMIN' && <NavLink to="/admin">Administration</NavLink>}
        </nav>
        <div className="app-header__user">
          <span className="app-header__name">{user.displayName}</span>
          {user.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
          <Button variant="ghost" size="small" onClick={logout}>Déconnexion</Button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}
````

#### `frontends/parking/src/components/ui/Alert/Alert.scss` — nouveau

````scss
@use 'sass:color';
@use '../../../styles/tokens' as *;

.alert {
  padding: $space-3 $space-4;
  border-radius: $radius-small;
  margin-bottom: $space-4;
  border: 1px solid transparent;

  &--error {
    background: $danger-soft;
    border-color: color.adjust($danger, $lightness: 40%);
    color: $danger;
  }

  &--success {
    background: $success-soft;
    border-color: color.adjust($success, $lightness: 50%);
    color: $success;
  }

  &--info {
    background: $info-soft;
    border-color: color.adjust($info, $lightness: 40%);
    color: $info;
  }

  // message + action : action alignée à droite, passe dessous si la place manque
  &--with-action {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: $space-3;
    flex-wrap: wrap;
  }
}
````

#### `frontends/parking/src/components/ui/Alert/Alert.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../Button/Button'
import { Alert } from './Alert'

const meta = {
  title: 'UI/Alert',
  component: Alert,
  args: { tone: 'info', children: 'Vous avez la place A-01 ce jour-là.' },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {}

export const Success: Story = { args: { tone: 'success', children: 'Place B-01 réservée.' } }

export const ErrorTone: Story = { name: 'Error', args: { tone: 'error', children: 'Email ou mot de passe incorrect' } }

/** Une action (bouton) à droite du message. */
export const WithAction: Story = {
  args: { action: <Button variant="ghost" size="small" onClick={fn()}>Annuler</Button> },
}
````

#### `frontends/parking/src/components/ui/Alert/Alert.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import './Alert.scss'

export interface AlertProps {
  /** `error` est annoncée immédiatement aux lecteurs d'écran (role="alert"), les autres poliment (role="status"). */
  tone: 'error' | 'success' | 'info'
  children: ReactNode
  /** Action proposée à droite du message (ex. bouton « Annuler »). */
  action?: ReactNode
}

/** Message de retour à l'utilisateur : erreur, confirmation ou information. */
export function Alert({ tone, children, action }: AlertProps) {
  return (
    <div className={cx('alert', `alert--${tone}`, action !== undefined && 'alert--with-action')} role={tone === 'error' ? 'alert' : 'status'}>
      {action === undefined ? children : <span>{children}</span>}
      {action}
    </div>
  )
}
````

#### `frontends/parking/src/components/ui/Badge/Badge.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.badge {
  display: inline-block;
  padding: 0.1rem 0.5rem;
  margin-left: $space-2;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: $bg;
  color: $text-muted;
  vertical-align: middle;
  white-space: nowrap;

  &:first-child {
    margin-left: 0;
  }

  &--accent {
    background: $accent-soft;
    color: $accent-dark;
  }
}
````

#### `frontends/parking/src/components/ui/Badge/Badge.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'

const meta = {
  title: 'UI/Badge',
  component: Badge,
  args: { children: 'brouillon' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}

export const Accent: Story = { args: { tone: 'accent', children: 'admin' } }

/** Après un texte, le badge prend une marge à gauche. */
export const AfterText: Story = {
  args: { tone: 'accent', children: 'admin' },
  render: (args) => (
    <span>
      Admin Démo<Badge {...args} />
    </span>
  ),
}
````

#### `frontends/parking/src/components/ui/Badge/Badge.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import './Badge.scss'

export interface BadgeProps {
  /** Couleur sémantique de l'étiquette. */
  tone?: 'neutral' | 'accent'
  children: ReactNode
}

/** Petite étiquette arrondie placée à côté d'un texte (rôle, statut…). */
export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return <span className={cx('badge', tone !== 'neutral' && `badge--${tone}`)}>{children}</span>
}
````

#### `frontends/parking/src/components/ui/Button/Button.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: $space-2;
  padding: $space-2 $space-4;
  border: 1px solid $border;
  border-radius: $radius-small;
  background: $surface;
  cursor: pointer;
  font-weight: 500;
  text-decoration: none;
  color: $text;
  white-space: nowrap;

  &:hover:not(:disabled) {
    border-color: $accent;
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &--primary {
    background: $accent;
    border-color: $accent;
    color: #ffffff;

    &:hover:not(:disabled) {
      background: $accent-dark;
      border-color: $accent-dark;
    }
  }

  &--ghost {
    background: transparent;
  }

  &--small {
    padding: $space-1 $space-3;
    font-size: 0.85rem;
  }
}
````

#### `frontends/parking/src/components/ui/Button/Button.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from './Button'

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'Ajouter', onClick: fn() },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Primary: Story = { args: { variant: 'primary', children: 'Se connecter' } }

export const Ghost: Story = { args: { variant: 'ghost', children: 'Déconnexion' } }

export const Small: Story = { args: { size: 'small', variant: 'primary', children: 'Réserver' } }

export const Disabled: Story = { args: { variant: 'primary', disabled: true, children: 'Libérer 0 jour(s)' } }
````

#### `frontends/parking/src/components/ui/Button/Button.tsx` — nouveau

````tsx
import type { ButtonHTMLAttributes } from 'react'
import { cx } from '@/lib/cx'
import './Button.scss'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'style'> {
  /** `primary` : action principale de l'écran · `ghost` : action secondaire discrète. */
  variant?: 'default' | 'primary' | 'ghost'
  /** `small` : onglets, listes, en-têtes. */
  size?: 'medium' | 'small'
}

/**
 * Bouton d'action. Accepte tous les attributs natifs d'un `<button>` (onClick, disabled, role, aria-*…),
 * sauf `className` et `style` : l'apparence passe uniquement par `variant` et `size`.
 * `type="button"` par défaut : préciser `type="submit"` pour valider un formulaire.
 */
export function Button({ variant = 'default', size = 'medium', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('btn', variant !== 'default' && `btn--${variant}`, size === 'small' && 'btn--small')}
      {...props}
    />
  )
}
````

#### `frontends/parking/src/components/ui/EmptyState/EmptyState.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.empty {
  text-align: center;
  padding: $space-6 $space-4;
  color: $text-muted;
  background: $surface;
  border: 1px dashed $border;
  border-radius: $radius;
}
````

#### `frontends/parking/src/components/ui/EmptyState/EmptyState.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { EmptyState } from './EmptyState'

const meta = {
  title: 'UI/EmptyState',
  component: EmptyState,
  args: { children: 'Jour non ouvré.' },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
````

#### `frontends/parking/src/components/ui/EmptyState/EmptyState.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './EmptyState.scss'

export interface EmptyStateProps {
  /** Message expliquant pourquoi il n'y a rien à afficher. */
  children: ReactNode
}

/** Encadré pointillé centré, affiché à la place d'un contenu vide (jour non ouvré, liste vide…). */
export function EmptyState({ children }: EmptyStateProps) {
  return <div className="empty">{children}</div>
}
````

#### `frontends/parking/src/components/ui/Loader/Loader.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.loading {
  display: flex;
  align-items: center;
  gap: $space-3;
  color: $text-muted;
  padding: $space-5 0;

  &::before {
    content: '';
    width: 18px;
    height: 18px;
    border: 2px solid $border;
    border-top-color: $accent;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
````

#### `frontends/parking/src/components/ui/Loader/Loader.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Loader } from './Loader'

const meta = {
  title: 'UI/Loader',
  component: Loader,
} satisfies Meta<typeof Loader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomLabel: Story = { args: { label: 'Restauration de la session…' } }
````

#### `frontends/parking/src/components/ui/Loader/Loader.tsx` — nouveau

````tsx
import './Loader.scss'

export interface LoaderProps {
  /** Texte affiché à côté de l'indicateur et lu par les lecteurs d'écran. */
  label?: string
}

/** Indicateur de chargement (spinner + texte), annoncé aux lecteurs d'écran (role="status"). */
export function Loader({ label = 'Chargement…' }: LoaderProps) {
  return (
    <div className="loading" role="status">
      {label}
    </div>
  )
}
````

#### `frontends/parking/src/components/ui/Text/Text.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.text--muted {
  color: $text-muted;
}

.text--small {
  font-size: 0.85rem;
}

.text--strong {
  font-weight: 600;
}
````

#### `frontends/parking/src/components/ui/Text/Text.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from './Text'

const meta = {
  title: 'UI/Text',
  component: Text,
  args: { children: 'Sous-sol -1' },
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Muted: Story = { args: { as: 'p', tone: 'muted', children: "Vous n'avez pas de place attitrée." } }

export const Small: Story = { args: { size: 'small' } }

export const SmallStrong: Story = { args: { size: 'small', strong: true, children: 'Alice Martin' } }

export const MutedSmallBlock: Story = { args: { as: 'div', tone: 'muted', size: 'small', children: 'titulaire de la place A-01' } }
````

#### `frontends/parking/src/components/ui/Text/Text.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import './Text.scss'

export interface TextProps {
  /** Élément HTML rendu : `p` pour un paragraphe, `span` dans une ligne, `div` pour un bloc. */
  as?: 'p' | 'span' | 'div'
  /** `muted` : texte secondaire (aide, détail, compteur). */
  tone?: 'default' | 'muted'
  /** `small` : texte de détail. */
  size?: 'medium' | 'small'
  /** Texte mis en avant (gras). */
  strong?: boolean
  children: ReactNode
}

/** Texte courant avec ses variantes de couleur, de taille et de graisse, sans classe CSS dans les pages. */
export function Text({ as: Tag = 'span', tone = 'default', size = 'medium', strong = false, children }: TextProps) {
  const className = cx(tone === 'muted' && 'text--muted', size === 'small' && 'text--small', strong && 'text--strong')
  return <Tag className={className || undefined}>{children}</Tag>
}
````

#### `frontends/parking/src/components/ui/index.ts` — nouveau

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (parking, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { EmptyState, type EmptyStateProps } from './EmptyState/EmptyState'
export { Loader, type LoaderProps } from './Loader/Loader'
export { Text, type TextProps } from './Text/Text'
````

#### `frontends/parking/src/lib/cx.ts` — nouveau

````ts
/** Concatène des noms de classes CSS en ignorant les valeurs fausses : cx('btn', small && 'btn--small'). */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
````

#### `frontends/parking/src/main.tsx` — remplace entièrement

````tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Styles globaux en premier : les styles des composants (importés par App) passent après.
import './styles/main.scss'
import App from '@/app/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
````

#### `frontends/parking/src/pages/DayPage.tsx` — modification (diff)

````diff
@@ -1,4 +1,5 @@
 import { useEffect, useState } from 'react'
+import { Alert, Button, EmptyState, Loader, Text } from '@/components/ui'
 import { formatDayShort, nextWorkingDays } from '@/lib/dates'
 import { mockApi, type ApiError, type DayDto, type SpotState } from '@/mocks/api'
 
@@ -42,30 +43,29 @@ export default function DayPage() {
       </div>
       <div className="row filters" role="tablist" aria-label="Jour">
         {days.map((d) => (
-          <button key={d} role="tab" aria-selected={d === date} className={`btn btn--small${d === date ? ' btn--primary' : ''}`} onClick={() => setDate(d)}>
+          <Button key={d} role="tab" aria-selected={d === date} size="small" variant={d === date ? 'primary' : 'default'} onClick={() => setDate(d)}>
             {formatDayShort(d)}
-          </button>
+          </Button>
         ))}
       </div>
-      {message && <div className="alert alert--success">{message}</div>}
-      {error && <div className="alert alert--error">{error}</div>}
-      {!view ? <div className="loading">Chargement…</div> : !view.workingDay ? <div className="empty">Jour non ouvré.</div> : (
+      {message && <Alert tone="success">{message}</Alert>}
+      {error && <Alert tone="error">{error}</Alert>}
+      {!view ? <Loader /> : !view.workingDay ? <EmptyState>Jour non ouvré.</EmptyState> : (
         <>
           {mine && (
-            <div className="alert alert--info row row--between">
+            <Alert tone="info" action={<Button variant="ghost" size="small" onClick={() => run(() => mockApi.cancel(date), 'Réservation annulée.')}>Annuler</Button>}>
               Vous avez la place {mine.number} ce jour-là.
-              <button className="btn btn--ghost btn--small" onClick={() => run(() => mockApi.cancel(date), 'Réservation annulée.')}>Annuler</button>
-            </div>
+            </Alert>
           )}
           <ul className="parking">
             {view.spots.map((s) => (
               <li key={s.spotId} className={`spot spot--${s.state.toLowerCase()}${s.mine ? ' spot--mine' : ''}`}>
                 <span className="spot__number">{s.number}</span>
-                <span className="small">{s.level}</span>
-                <span className="small">{LABELS[s.state]}</span>
-                {s.occupantName && <span className="small strong">{s.occupantName}</span>}
+                <Text size="small">{s.level}</Text>
+                <Text size="small">{LABELS[s.state]}</Text>
+                {s.occupantName && <Text size="small" strong>{s.occupantName}</Text>}
                 {(s.state === 'FREE' || s.state === 'RELEASED') && !mine && (
-                  <button className="btn btn--primary btn--small" onClick={() => run(() => mockApi.book(date, s.spotId), `Place ${s.number} réservée.`)}>Réserver</button>
+                  <Button variant="primary" size="small" onClick={() => run(() => mockApi.book(date, s.spotId), `Place ${s.number} réservée.`)}>Réserver</Button>
                 )}
               </li>
             ))}
````

#### `frontends/parking/src/pages/LoginPage.tsx` — modification (diff)

````diff
@@ -1,5 +1,6 @@
 import { useState, type FormEvent } from 'react'
 import { useNavigate } from 'react-router'
+import { Alert, Badge, Button, Text } from '@/components/ui'
 import { useAuth } from '@/features/auth/AuthProvider'
 import { mockApi, type ApiError } from '@/mocks/api'
 
@@ -32,9 +33,9 @@ export default function LoginPage() {
     <div className="login">
       <div className="login__card card">
         <h1 className="login__title">Parking d'entreprise</h1>
-        <p className="muted">Partage des places de parking attribuées</p>
+        <Text as="p" tone="muted">Partage des places de parking attribuées</Text>
 
-        {error && <div className="alert alert--error">{error}</div>}
+        {error && <Alert tone="error">{error}</Alert>}
 
         <form className="stack" onSubmit={onSubmit}>
           <label className="field">
@@ -45,9 +46,9 @@ export default function LoginPage() {
             <span>Mot de passe</span>
             <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
           </label>
-          <button className="btn btn--primary" type="submit" disabled={loading}>
+          <Button variant="primary" type="submit" disabled={loading}>
             {loading ? 'Connexion…' : 'Se connecter'}
-          </button>
+          </Button>
         </form>
 
         <div className="login__demo">
@@ -66,30 +67,30 @@ export default function LoginPage() {
                 <tr key={a.email}>
                   <td>
                     {a.displayName}
-                    {a.role === 'ADMIN' && <span className="badge badge--accent">admin</span>}
-                    {a.note && <div className="muted small">{a.note}</div>}
+                    {a.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
+                    {a.note && <Text as="div" tone="muted" size="small">{a.note}</Text>}
                   </td>
                   <td>{a.email}</td>
                   <td>
                     <code>{a.password}</code>
                   </td>
                   <td>
-                    <button
-                      type="button"
-                      className="btn btn--ghost btn--small"
+                    <Button
+                      variant="ghost"
+                      size="small"
                       onClick={() => {
                         setEmail(a.email)
                         setPassword(a.password)
                       }}
                     >
                       Utiliser
-                    </button>
+                    </Button>
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
-          <p className="muted small">Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</p>
+          <Text as="p" tone="muted" size="small">Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</Text>
         </div>
       </div>
     </div>
````

#### `frontends/parking/src/pages/MySpotPage.tsx` — modification (diff)

````diff
@@ -1,4 +1,5 @@
 import { useEffect, useState } from 'react'
+import { Alert, Button, Loader, Text } from '@/components/ui'
 import { formatDayLong, nextWorkingDays } from '@/lib/dates'
 import { mockApi, type ApiError, type MeDto } from '@/mocks/api'
 
@@ -24,13 +25,13 @@ export default function MySpotPage() {
     }
   }
 
-  if (!me) return error ? <div className="alert alert--error">{error}</div> : <div className="loading">Chargement…</div>
+  if (!me) return error ? <Alert tone="error">{error}</Alert> : <Loader />
   const upcoming = nextWorkingDays(15)
 
   return (
     <div className="narrow-page">
       <h1>Ma place</h1>
-      {error && <div className="alert alert--error">{error}</div>}
+      {error && <Alert tone="error">{error}</Alert>}
       {me.spot ? (
         <div className="card stack">
           <p>Vous êtes titulaire de la place <strong>{me.spot.number}</strong> ({me.spot.level}). Libérez-la les jours où vous êtes absent.</p>
@@ -43,7 +44,7 @@ export default function MySpotPage() {
                   {isReleased ? (
                     <>
                       <span>{formatDayLong(d)}</span>
-                      {taken ? <span className="small">réservée par un collègue</span> : <button type="button" className="btn btn--ghost btn--small" onClick={() => run(() => mockApi.takeBack(d))}>Reprendre</button>}
+                      {taken ? <Text size="small">réservée par un collègue</Text> : <Button variant="ghost" size="small" onClick={() => run(() => mockApi.takeBack(d))}>Reprendre</Button>}
                     </>
                   ) : (
                     <>
@@ -55,19 +56,19 @@ export default function MySpotPage() {
               )
             })}
           </div>
-          <button className="btn btn--primary" disabled={selected.length === 0} onClick={() => run(() => mockApi.release(selected))}>Libérer {selected.length} jour(s)</button>
+          <Button variant="primary" disabled={selected.length === 0} onClick={() => run(() => mockApi.release(selected))}>Libérer {selected.length} jour(s)</Button>
         </div>
       ) : (
-        <p className="muted">Vous n'avez pas de place attitrée : réservez une place libérée depuis « Places du jour ».</p>
+        <Text as="p" tone="muted">Vous n'avez pas de place attitrée : réservez une place libérée depuis « Places du jour ».</Text>
       )}
       <div className="section">
         <h2>Mes réservations</h2>
-        {me.bookings.length === 0 ? <p className="muted">Aucune.</p> : (
+        {me.bookings.length === 0 ? <Text as="p" tone="muted">Aucune.</Text> : (
           <ul className="stack stack--small">
             {me.bookings.map((b) => (
               <li key={b.id} className="card row row--between">
                 <span>{formatDayLong(b.day)} — place <strong>{b.spotNumber}</strong> ({b.level})</span>
-                <button className="btn btn--ghost btn--small" onClick={() => run(() => mockApi.cancel(b.day))}>Annuler</button>
+                <Button variant="ghost" size="small" onClick={() => run(() => mockApi.cancel(b.day))}>Annuler</Button>
               </li>
             ))}
           </ul>
````

#### `frontends/parking/src/pages/ParkingAdminPage.tsx` — modification (diff)

````diff
@@ -1,5 +1,6 @@
 import { useEffect, useState } from 'react'
-import { mockApi, type ApiError, type SpotDto, type UsageDto, type UserSummary } from '../mocks/api'
+import { Alert, Button, Text } from '@/components/ui'
+import { mockApi, type ApiError, type SpotDto, type UsageDto, type UserSummary } from '@/mocks/api'
 
 export default function ParkingAdminPage() {
   const [spots, setSpots] = useState<SpotDto[]>([])
@@ -34,7 +35,7 @@ export default function ParkingAdminPage() {
   return (
     <div>
       <h1>Administration du parking</h1>
-      {error && <div className="alert alert--error">{error}</div>}
+      {error && <Alert tone="error">{error}</Alert>}
       <div className="grid grid--2">
         <div className="card">
           <h2>Places et titulaires</h2>
@@ -42,7 +43,7 @@ export default function ParkingAdminPage() {
             <tbody>
               {spots.map((s) => (
                 <tr key={s.id}>
-                  <td><strong>{s.number}</strong><div className="small muted">{s.level}</div></td>
+                  <td><strong>{s.number}</strong><Text as="div" tone="muted" size="small">{s.level}</Text></td>
                   <td>
                     <select value={s.holderId ?? ''} onChange={(e) => run(() => mockApi.setHolder(s.id, e.target.value || null))} aria-label={`Titulaire de ${s.number}`}>
                       <option value="">Sans titulaire</option>
@@ -56,7 +57,7 @@ export default function ParkingAdminPage() {
           <div className="row section">
             <input placeholder="Numéro (ex. C-01)" value={number} onChange={(e) => setNumber(e.target.value)} />
             <input placeholder="Niveau" value={level} onChange={(e) => setLevel(e.target.value)} />
-            <button className="btn btn--small" onClick={() => run(() => mockApi.createSpot(number, level)).then(() => { setNumber(''); setLevel('') })}>Ajouter</button>
+            <Button size="small" onClick={() => run(() => mockApi.createSpot(number, level)).then(() => { setNumber(''); setLevel('') })}>Ajouter</Button>
           </div>
         </div>
         <div className="card stack stack--small">
````

#### `frontends/parking/src/styles/main.scss` — modification (diff)

````diff
@@ -207,51 +207,6 @@ ul {
   padding: $space-5;
 }
 
-.btn {
-  display: inline-flex;
-  align-items: center;
-  justify-content: center;
-  gap: $space-2;
-  padding: $space-2 $space-4;
-  border: 1px solid $border;
-  border-radius: $radius-small;
-  background: $surface;
-  cursor: pointer;
-  font-weight: 500;
-  text-decoration: none;
-  color: $text;
-  white-space: nowrap;
-
-  &:hover:not(:disabled) {
-    border-color: $accent;
-  }
-
-  &:disabled {
-    opacity: 0.55;
-    cursor: not-allowed;
-  }
-
-  &--primary {
-    background: $accent;
-    border-color: $accent;
-    color: #ffffff;
-
-    &:hover:not(:disabled) {
-      background: $accent-dark;
-      border-color: $accent-dark;
-    }
-  }
-
-  &--ghost {
-    background: transparent;
-  }
-
-  &--small {
-    padding: $space-1 $space-3;
-    font-size: 0.85rem;
-  }
-}
-
 .field {
   display: flex;
   flex-direction: column;
@@ -312,86 +267,6 @@ ul {
   }
 }
 
-.badge {
-  display: inline-block;
-  padding: 0.1rem 0.5rem;
-  margin-left: $space-2;
-  border-radius: 999px;
-  font-size: 0.75rem;
-  font-weight: 600;
-  background: $bg;
-  color: $text-muted;
-  vertical-align: middle;
-  white-space: nowrap;
-
-  &:first-child {
-    margin-left: 0;
-  }
-
-  &--accent {
-    background: $accent-soft;
-    color: $accent-dark;
-  }
-}
-
-.alert {
-  padding: $space-3 $space-4;
-  border-radius: $radius-small;
-  margin-bottom: $space-4;
-  border: 1px solid transparent;
-
-  &--error {
-    background: $danger-soft;
-    border-color: color.adjust($danger, $lightness: 40%);
-    color: $danger;
-  }
-
-  &--success {
-    background: $success-soft;
-    border-color: color.adjust($success, $lightness: 50%);
-    color: $success;
-  }
-
-  &--info {
-    background: $info-soft;
-    border-color: color.adjust($info, $lightness: 40%);
-    color: $info;
-  }
-}
-
-.loading {
-  display: flex;
-  align-items: center;
-  gap: $space-3;
-  color: $text-muted;
-  padding: $space-5 0;
-
-  &::before {
-    content: '';
-    width: 18px;
-    height: 18px;
-    border: 2px solid $border;
-    border-top-color: $accent;
-    border-radius: 50%;
-    animation: spin 0.8s linear infinite;
-  }
-}
-
-@keyframes spin {
-  to {
-    transform: rotate(360deg);
-  }
-}
-
-.empty {
-  text-align: center;
-  padding: $space-6 $space-4;
-  color: $text-muted;
-  background: $surface;
-  border: 1px dashed $border;
-  border-radius: $radius;
-}
-
 // barre de progression native : la largeur vient des attributs value / max (pas de style inline)
 progress.progress {
   appearance: none;
@@ -422,18 +297,6 @@ progress.progress {
   }
 }
 
-.muted {
-  color: $text-muted;
-}
-
-.small {
-  font-size: 0.85rem;
-}
-
-.strong {
-  font-weight: 600;
-}
-
 // ---------- Page : Connexion ----------
 
 .login {
````


**Vérifier** : build, lint:styles, build-storybook (20 stories), `npm run e2e` → 13 passed, comparaison visuelle → 5 passed.

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
feat(ui): composants de base Button, Badge, Alert, Loader, Text, EmptyState

Premiers composants de la bibliothèque (components/ui), chacun
autoporteur (tsx + scss + stories) :
- Button : variant (default, primary, ghost), size ; attributs natifs
  acceptés sauf className / style ; type="button" par défaut
- Badge : tone (neutral, accent)
- Alert : tone (error, success, info), action facultative à droite ;
  role="alert" pour les erreurs, role="status" sinon
- Loader : indicateur de chargement annoncé (role="status")
- Text : as, tone (muted), size (small), strong
- EmptyState : encadré d'un contenu vide (« Jour non ouvré. »)

Les pages et l'en-tête (app/AppLayout) n'écrivent plus de classes btn,
badge, alert, loading, empty, muted, small ou strong ; les règles
correspondantes quittent main.scss. Utilitaire lib/cx.ts pour composer
les classes. main.tsx charge les styles globaux avant App : le reset
passe avant les styles des composants, comme dans la feuille d'origine.

Rendu vérifié identique (0 pixel d'écart) et tests E2E au vert.
EOF
git push
```

---

## Étape 7 — Composants de formulaire

**Objectif** : Field et Select.

- **Field** : libellé + contrôle dans un `<label>` ; le contrôle reçoit l'habillage commun. Les tests trouvent les champs par leur libellé (`getByLabel('Email')`) : le `<label>` qui entoure le champ suffit.
- **Select** : liste native pilotée par un tableau d'options ; `onChange` reçoit directement la valeur ; `placeholder` ajoute une option vide (« Sans titulaire »). Hors d'un Field, un `aria-label` est obligatoire (« Titulaire de A-01 »).

#### `frontends/parking/src/components/ui/Field/Field.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.field {
  display: flex;
  flex-direction: column;
  gap: $space-1;

  > span {
    font-size: 0.85rem;
    font-weight: 500;
    color: $text-muted;
  }

  input {
    padding: $space-2 $space-3;
    border: 1px solid $border;
    border-radius: $radius-small;
    background: $surface;
    width: 100%;

    &:focus {
      outline: 2px solid $accent-soft;
      border-color: $accent;
    }
  }
}
````

#### `frontends/parking/src/components/ui/Field/Field.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Field } from './Field'

const meta = {
  title: 'UI/Field',
  component: Field,
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
  args: { label: 'Email', children: <input type="email" placeholder="alice@example.com" /> },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const TextInput: Story = {}

export const Password: Story = { args: { label: 'Mot de passe', children: <input type="password" defaultValue="secret" /> } }
````

#### `frontends/parking/src/components/ui/Field/Field.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './Field.scss'

export interface FieldProps {
  /** Libellé du champ : il est relié au contrôle (le tout est un `<label>`). */
  label: string
  /** Le contrôle saisi : `<input>`… */
  children: ReactNode
}

/** Champ de formulaire : libellé au-dessus du contrôle, qui reçoit l'habillage commun (bordure, focus, pleine largeur). */
export function Field({ label, children }: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  )
}
````

#### `frontends/parking/src/components/ui/Select/Select.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Select } from './Select'

const people = [
  { value: 'u-alice', label: 'Alice Martin' },
  { value: 'u-hugo', label: 'Hugo Titulaire' },
]

const meta = {
  title: 'UI/Select',
  component: Select,
  args: { value: 'u-hugo', options: people, onChange: fn(), 'aria-label': 'Titulaire de A-01' },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Option vide en tête : « aucune valeur » est un choix possible. */
export const WithPlaceholder: Story = { args: { value: '', placeholder: 'Sans titulaire' } }

export const Disabled: Story = { args: { disabled: true } }
````

#### `frontends/parking/src/components/ui/Select/Select.tsx` — nouveau

````tsx
import type { SelectHTMLAttributes } from 'react'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'style' | 'value' | 'onChange' | 'children'> {
  /** Valeur sélectionnée (`''` = aucune). */
  value: string
  options: SelectOption[]
  /** Reçoit directement la valeur choisie. */
  onChange: (value: string) => void
  /** Si fourni, ajoute en tête une option vide portant ce texte (« Sans titulaire »…). */
  placeholder?: string
}

/**
 * Liste déroulante native pilotée par un tableau d'options, sans habillage propre (style natif).
 * Sans libellé visible, donner un `aria-label`.
 */
export function Select({ value, options, onChange, placeholder, ...props }: SelectProps) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
````

#### `frontends/parking/src/components/ui/index.ts` — remplace entièrement

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (parking, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { EmptyState, type EmptyStateProps } from './EmptyState/EmptyState'
export { Loader, type LoaderProps } from './Loader/Loader'
export { Text, type TextProps } from './Text/Text'
export { Field, type FieldProps } from './Field/Field'
export { Select, type SelectOption, type SelectProps } from './Select/Select'
````

#### `frontends/parking/src/pages/LoginPage.tsx` — modification (diff)

````diff
@@ -1,6 +1,6 @@
 import { useState, type FormEvent } from 'react'
 import { useNavigate } from 'react-router'
-import { Alert, Badge, Button, Text } from '@/components/ui'
+import { Alert, Badge, Button, Field, Text } from '@/components/ui'
 import { useAuth } from '@/features/auth/AuthProvider'
 import { mockApi, type ApiError } from '@/mocks/api'
 
@@ -38,14 +38,12 @@ export default function LoginPage() {
         {error && <Alert tone="error">{error}</Alert>}
 
         <form className="stack" onSubmit={onSubmit}>
-          <label className="field">
-            <span>Email</span>
+          <Field label="Email">
             <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
-          </label>
-          <label className="field">
-            <span>Mot de passe</span>
+          </Field>
+          <Field label="Mot de passe">
             <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
-          </label>
+          </Field>
           <Button variant="primary" type="submit" disabled={loading}>
             {loading ? 'Connexion…' : 'Se connecter'}
           </Button>
````

#### `frontends/parking/src/pages/ParkingAdminPage.tsx` — modification (diff)

````diff
@@ -1,5 +1,5 @@
 import { useEffect, useState } from 'react'
-import { Alert, Button, Text } from '@/components/ui'
+import { Alert, Button, Select, Text } from '@/components/ui'
 import { mockApi, type ApiError, type SpotDto, type UsageDto, type UserSummary } from '@/mocks/api'
 
 export default function ParkingAdminPage() {
@@ -45,10 +45,13 @@ export default function ParkingAdminPage() {
                 <tr key={s.id}>
                   <td><strong>{s.number}</strong><Text as="div" tone="muted" size="small">{s.level}</Text></td>
                   <td>
-                    <select value={s.holderId ?? ''} onChange={(e) => run(() => mockApi.setHolder(s.id, e.target.value || null))} aria-label={`Titulaire de ${s.number}`}>
-                      <option value="">Sans titulaire</option>
-                      {people.map((p) => <option key={p.id} value={p.id}>{p.displayName}</option>)}
-                    </select>
+                    <Select
+                      aria-label={`Titulaire de ${s.number}`}
+                      value={s.holderId ?? ''}
+                      placeholder="Sans titulaire"
+                      options={people.map((p) => ({ value: p.id, label: p.displayName }))}
+                      onChange={(holderId) => run(() => mockApi.setHolder(s.id, holderId || null))}
+                    />
                   </td>
                 </tr>
               ))}
````

#### `frontends/parking/src/styles/main.scss` — modification (diff)

````diff
@@ -207,31 +207,6 @@ ul {
   padding: $space-5;
 }
 
-.field {
-  display: flex;
-  flex-direction: column;
-  gap: $space-1;
-
-  > span {
-    font-size: 0.85rem;
-    font-weight: 500;
-    color: $text-muted;
-  }
-
-  input {
-    padding: $space-2 $space-3;
-    border: 1px solid $border;
-    border-radius: $radius-small;
-    background: $surface;
-    width: 100%;
-
-    &:focus {
-      outline: 2px solid $accent-soft;
-      border-color: $accent;
-    }
-  }
-}
-
 .table {
   width: 100%;
   border-collapse: collapse;
````


**Vérifier** : build, lint:styles, build-storybook, e2e (13 passed), comparaison visuelle (5 passed).

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
feat(ui): composants de formulaire Field, Select

- Field : libellé + contrôle dans un <label> (le contrôle reçoit
  l'habillage commun : bordure, focus, pleine largeur)
- Select : liste native pilotée par un tableau d'options, onChange reçoit
  la valeur, option vide facultative (placeholder) ; style natif, comme
  la liste des titulaires d'origine

La page de connexion n'écrit plus de <label className="field">, la page
d'administration plus de boucle <option>. La règle .field quitte
main.scss. Pas de Checkbox générique à ce stade : les cases de « Ma
place » font partie d'un composant métier (jour à libérer).

Rendu vérifié identique (0 pixel d'écart) et tests E2E au vert.
EOF
git push
```

---

## Étape 8 — Primitives et gabarits de mise en page

**Objectif** : les briques de mise en page (`components/ui`) et les gabarits d'écran (`components/layout`).

- **Stack** (empilement vertical, `gap`), **Row** (ligne, `justify`), **Grid** (deux colonnes, une seule sous 720 px), **Card** (surface bordée).
- **AppLayout** : en-tête (marque, navigation, utilisateur) + contenu. La navigation est une **donnée** (`NavItem[]`). `src/app/AppLayout.tsx` garde son rôle de branchement : il lit la session, construit la navigation selon le rôle, et délègue le rendu au gabarit (importé sous le nom `Layout` pour éviter le conflit de noms).
- **AuthLayout** : carte centrée de la page de connexion.
- **Page** (`narrow`) : racine d'une page. Attention : **elle n'impose aucun espacement**. Dans ce front, les espaces viennent des marges des blocs (en-tête, alertes, sections) ; un `gap` changerait le rendu (le titre « Ma place » touche la carte en dessous dans l'original, et doit continuer à la toucher).
- **PageHeader** : titre + résumé (« 3 place(s) libre(s) »), rendu avec la même structure HTML que l'original (`div.page-header > div > h1 + p`).
- **Section** : section titrée (« Mes réservations »).

Les pages gardent quelques classes (plan du parking, jours à libérer, tableau, utilisation) : elles partent aux étapes 9 et 10.

#### `frontends/parking/src/app/AppLayout.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import { AppLayout as Layout, type NavItem } from '@/components/layout'
import { useAuth } from '@/features/auth/AuthProvider'

const NAV: NavItem[] = [
  { to: '/', label: 'Places du jour', end: true },
  { to: '/me', label: 'Ma place' },
]

const ADMIN_NAV: NavItem[] = [{ to: '/admin', label: 'Administration' }]

/** Branche le gabarit AppLayout sur la session : navigation selon le rôle, nom, déconnexion. */
export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  const isAdmin = user.role === 'ADMIN'
  return (
    <Layout brand="Parking d'entreprise" nav={isAdmin ? [...NAV, ...ADMIN_NAV] : NAV} userName={user.displayName} isAdmin={isAdmin} onLogout={logout}>
      {children}
    </Layout>
  )
}
````

#### `frontends/parking/src/components/layout/AppLayout/AppLayout.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.app-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: $space-5;
  padding: $space-3 $space-5;
  background: $surface;
  border-bottom: 1px solid $border;
  flex-wrap: wrap;

  &__brand {
    font-weight: 700;
    font-size: 1.1rem;
    color: $accent;
    white-space: nowrap;
  }

  &__nav {
    display: flex;
    gap: $space-1;
    flex: 1;
    flex-wrap: wrap;

    a {
      padding: $space-2 $space-3;
      border-radius: $radius-small;
      color: $text-muted;
      text-decoration: none;
      font-weight: 500;

      &:hover {
        background: $bg;
        color: $text;
      }

      // classe posée par NavLink sur le lien de la page courante
      &.active {
        background: $accent-soft;
        color: $accent-dark;
      }
    }
  }

  &__user {
    display: flex;
    align-items: center;
    gap: $space-3;
    font-size: 0.9rem;
  }
}

.app-main {
  max-width: 1100px;
  margin: 0 auto;
  padding: $space-6 $space-5;

  @include narrow {
    padding: $space-5 $space-4;
  }
}
````

#### `frontends/parking/src/components/layout/AppLayout/AppLayout.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { fn } from 'storybook/test'
import { AppLayout } from './AppLayout'

const nav = [
  { to: '/', label: 'Places du jour', end: true },
  { to: '/me', label: 'Ma place' },
]

const meta = {
  title: 'Layout/AppLayout',
  component: AppLayout,
  parameters: { layout: 'fullscreen' },
  // NavLink a besoin d'un routeur : la route initiale décide du lien actif.
  decorators: [(Story) => <MemoryRouter initialEntries={['/']}><Story /></MemoryRouter>],
  args: { brand: "Parking d'entreprise", nav, userName: 'Alice Martin', onLogout: fn(), children: <h1>Places du jour</h1> },
} satisfies Meta<typeof AppLayout>

export default meta
type Story = StoryObj<typeof meta>

export const User: Story = {}

export const Admin: Story = {
  args: { userName: 'Admin Démo', isAdmin: true, nav: [...nav, { to: '/admin', label: 'Administration' }] },
}
````

#### `frontends/parking/src/components/layout/AppLayout/AppLayout.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Badge, Button } from '@/components/ui'
import './AppLayout.scss'

export interface NavItem {
  to: string
  label: string
  /** Lien actif seulement sur la route exacte (utile pour `/`). */
  end?: boolean
}

export interface AppLayoutProps {
  /** Nom de l'application, en haut à gauche. */
  brand: string
  /** Liens de navigation : la page courante est mise en évidence. */
  nav: NavItem[]
  /** Utilisateur connecté, affiché à droite. */
  userName: string
  /** Affiche le badge « admin » à côté du nom. */
  isAdmin?: boolean
  onLogout: () => void
  children: ReactNode
}

/** Gabarit des pages connectées : en-tête collant (marque, navigation, utilisateur) + contenu centré. */
export function AppLayout({ brand, nav, userName, isAdmin = false, onLogout, children }: AppLayoutProps) {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">{brand}</div>
        <nav className="app-header__nav">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="app-header__user">
          <span className="app-header__name">{userName}</span>
          {isAdmin && <Badge tone="accent">admin</Badge>}
          <Button variant="ghost" size="small" onClick={onLogout}>
            Déconnexion
          </Button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}
````

#### `frontends/parking/src/components/layout/AuthLayout/AuthLayout.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.auth-layout {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $space-5;
  background: linear-gradient(160deg, $accent-soft, $bg 60%);

  &__card {
    width: 100%;
    max-width: 560px;
  }

  &__title {
    color: $accent;
  }
}
````

#### `frontends/parking/src/components/layout/AuthLayout/AuthLayout.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert, Button, Field } from '@/components/ui'
import { AuthLayout } from './AuthLayout'

const form = (
  <>
    <Field label="Email">
      <input type="email" />
    </Field>
    <Field label="Mot de passe">
      <input type="password" />
    </Field>
    <Button variant="primary">Se connecter</Button>
  </>
)

const meta = {
  title: 'Layout/AuthLayout',
  component: AuthLayout,
  parameters: { layout: 'fullscreen' },
  args: { title: "Parking d'entreprise", subtitle: 'Partage des places de parking attribuées', children: form },
} satisfies Meta<typeof AuthLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Login: Story = {}

export const WithError: Story = {
  args: {
    children: (
      <>
        <Alert tone="error">Email ou mot de passe incorrect</Alert>
        {form}
      </>
    ),
  },
}
````

#### `frontends/parking/src/components/layout/AuthLayout/AuthLayout.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { Card, Stack, Text } from '@/components/ui'
import './AuthLayout.scss'

export interface AuthLayoutProps {
  /** Nom de l'application. */
  title: string
  /** Phrase d'accroche sous le titre. */
  subtitle?: string
  /** Formulaire et messages. */
  children: ReactNode
}

/** Gabarit des pages publiques (connexion) : carte centrée sur un fond dégradé. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <main className="auth-layout">
      <div className="auth-layout__card">
        <Card>
          <Stack>
            <h1 className="auth-layout__title">{title}</h1>
            {subtitle && <Text as="p" tone="muted">{subtitle}</Text>}
            {children}
          </Stack>
        </Card>
      </div>
    </main>
  )
}
````

#### `frontends/parking/src/components/layout/Page/Page.scss` — nouveau

````scss
.page--narrow {
  max-width: 720px;
  margin: 0 auto;
}
````

#### `frontends/parking/src/components/layout/Page/Page.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '@/components/ui'
import { Page } from './Page'

const meta = {
  title: 'Layout/Page',
  component: Page,
  args: {
    children: (
      <>
        <h1>Ma place</h1>
        <Card>Vous êtes titulaire de la place A-01.</Card>
      </>
    ),
  },
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>

export const FullWidth: Story = {}

export const Narrow: Story = { args: { narrow: true } }
````

#### `frontends/parking/src/components/layout/Page/Page.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './Page.scss'

export interface PageProps {
  /** Contenu centré sur 720 px de large (pages de lecture et de saisie). */
  narrow?: boolean
  children: ReactNode
}

/** Racine d'une page ; les sections gèrent elles-mêmes leurs marges (pas d'espacement imposé). */
export function Page({ narrow = false, children }: PageProps) {
  return <div className={narrow ? 'page--narrow' : undefined}>{children}</div>
}
````

#### `frontends/parking/src/components/layout/PageHeader/PageHeader.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: $space-4;
  margin-bottom: $space-5;
  flex-wrap: wrap;

  p {
    color: $text-muted;
    margin-top: $space-1;
  }
}
````

#### `frontends/parking/src/components/layout/PageHeader/PageHeader.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { PageHeader } from './PageHeader'

const meta = {
  title: 'Layout/PageHeader',
  component: PageHeader,
  args: { title: 'Places du jour' },
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const TitleOnly: Story = {}

export const WithSubtitle: Story = { args: { subtitle: '3 place(s) libre(s)' } }
````

#### `frontends/parking/src/components/layout/PageHeader/PageHeader.tsx` — nouveau

````tsx
import './PageHeader.scss'

export interface PageHeaderProps {
  /** Titre de la page (unique `<h1>` de l'écran). */
  title: string
  /** Information résumée sous le titre (« 3 place(s) libre(s) »). */
  subtitle?: string
}

/** En-tête de page : titre et résumé, suivi d'un espacement avant le contenu. */
export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </div>
  )
}
````

#### `frontends/parking/src/components/layout/Section/Section.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.section {
  margin-top: $space-6;

  > h2 {
    margin-bottom: $space-3;
  }
}
````

#### `frontends/parking/src/components/layout/Section/Section.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from '@/components/ui'
import { Section } from './Section'

const meta = {
  title: 'Layout/Section',
  component: Section,
  args: { title: 'Mes réservations', children: <Text as="p" tone="muted">Aucune.</Text> },
} satisfies Meta<typeof Section>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
````

#### `frontends/parking/src/components/layout/Section/Section.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './Section.scss'

export interface SectionProps {
  /** Titre de la section (`<h2>`). */
  title: string
  children: ReactNode
}

/** Section secondaire d'une page : titre et contenu, séparés du bloc précédent par une large marge. */
export function Section({ title, children }: SectionProps) {
  return (
    <section className="section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}
````

#### `frontends/parking/src/components/layout/index.ts` — nouveau

````ts
// Gabarits : structure des écrans (application, connexion, page, en-tête, section).
export { AppLayout, type AppLayoutProps, type NavItem } from './AppLayout/AppLayout'
export { AuthLayout, type AuthLayoutProps } from './AuthLayout/AuthLayout'
export { Page, type PageProps } from './Page/Page'
export { PageHeader, type PageHeaderProps } from './PageHeader/PageHeader'
export { Section, type SectionProps } from './Section/Section'
````

#### `frontends/parking/src/components/ui/Card/Card.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.card {
  background: $surface;
  border: 1px solid $border;
  border-radius: $radius;
  box-shadow: $shadow;
  padding: $space-5;
}
````

#### `frontends/parking/src/components/ui/Card/Card.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from './Card'

const meta = {
  title: 'UI/Card',
  component: Card,
  args: { children: 'Vous êtes titulaire de la place A-01 (Sous-sol -1).' },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Titled: Story = {
  args: {
    children: (
      <>
        <h2>Places et titulaires</h2>
        <p>Contenu de la carte.</p>
      </>
    ),
  },
}
````

#### `frontends/parking/src/components/ui/Card/Card.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './Card.scss'

export interface CardProps {
  children: ReactNode
}

/** Surface blanche bordée et ombrée qui regroupe un contenu. */
export function Card({ children }: CardProps) {
  return <div className="card">{children}</div>
}
````

#### `frontends/parking/src/components/ui/Grid/Grid.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.grid {
  display: grid;
  gap: $space-4;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  @include narrow {
    grid-template-columns: 1fr;
  }
}
````

#### `frontends/parking/src/components/ui/Grid/Grid.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card/Card'
import { Grid } from './Grid'

const meta = {
  title: 'UI/Grid',
  component: Grid,
  args: {
    children: (
      <>
        <Card>Places et titulaires</Card>
        <Card>Utilisation</Card>
      </>
    ),
  },
} satisfies Meta<typeof Grid>

export default meta
type Story = StoryObj<typeof meta>

export const TwoColumns: Story = {}

/** Sous 720 px, les colonnes s'empilent. */
export const Narrow: Story = { globals: { viewport: { value: 'mobile1' } } }
````

#### `frontends/parking/src/components/ui/Grid/Grid.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './Grid.scss'

export interface GridProps {
  children: ReactNode
}

/** Deux colonnes de même largeur ; une seule colonne sur petit écran (≤ 720 px). */
export function Grid({ children }: GridProps) {
  return <div className="grid">{children}</div>
}
````

#### `frontends/parking/src/components/ui/Row/Row.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.row {
  display: flex;
  align-items: center;
  gap: $space-3;
  flex-wrap: wrap;

  &--between {
    justify-content: space-between;
  }
}
````

#### `frontends/parking/src/components/ui/Row/Row.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { Row } from './Row'

const meta = {
  title: 'UI/Row',
  component: Row,
  args: {
    children: (
      <>
        <h2>Utilisation</h2>
        <Button size="small">Action</Button>
      </>
    ),
  },
} satisfies Meta<typeof Row>

export default meta
type Story = StoryObj<typeof meta>

export const Start: Story = {}

export const Between: Story = { args: { justify: 'between' } }
````

#### `frontends/parking/src/components/ui/Row/Row.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import './Row.scss'

export interface RowProps {
  /** `between` : premier et dernier enfant aux extrémités. */
  justify?: 'start' | 'between'
  children: ReactNode
}

/** Aligne ses enfants sur une ligne, centrés verticalement ; passe à la ligne si la place manque. */
export function Row({ justify = 'start', children }: RowProps) {
  return <div className={cx('row', justify === 'between' && 'row--between')}>{children}</div>
}
````

#### `frontends/parking/src/components/ui/Stack/Stack.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.stack {
  display: flex;
  flex-direction: column;
  gap: $space-4;

  &--small {
    gap: $space-2;
  }
}
````

#### `frontends/parking/src/components/ui/Stack/Stack.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card/Card'
import { Stack } from './Stack'

const meta = {
  title: 'UI/Stack',
  component: Stack,
  args: {
    children: (
      <>
        <Card>Premier bloc</Card>
        <Card>Deuxième bloc</Card>
      </>
    ),
  },
} satisfies Meta<typeof Stack>

export default meta
type Story = StoryObj<typeof meta>

export const Medium: Story = {}

export const Small: Story = { args: { gap: 'small' } }
````

#### `frontends/parking/src/components/ui/Stack/Stack.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import './Stack.scss'

export interface StackProps {
  /** Espacement vertical entre les enfants. */
  gap?: 'medium' | 'small'
  children: ReactNode
}

/** Empile ses enfants verticalement avec un espacement régulier. */
export function Stack({ gap = 'medium', children }: StackProps) {
  return <div className={cx('stack', gap === 'small' && 'stack--small')}>{children}</div>
}
````

#### `frontends/parking/src/components/ui/index.ts` — remplace entièrement

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (parking, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { EmptyState, type EmptyStateProps } from './EmptyState/EmptyState'
export { Loader, type LoaderProps } from './Loader/Loader'
export { Text, type TextProps } from './Text/Text'
export { Field, type FieldProps } from './Field/Field'
export { Select, type SelectOption, type SelectProps } from './Select/Select'
export { Card, type CardProps } from './Card/Card'
export { Grid, type GridProps } from './Grid/Grid'
export { Row, type RowProps } from './Row/Row'
export { Stack, type StackProps } from './Stack/Stack'
````

#### `frontends/parking/src/pages/DayPage.tsx` — modification (diff)

````diff
@@ -1,4 +1,5 @@
 import { useEffect, useState } from 'react'
+import { Page, PageHeader } from '@/components/layout'
 import { Alert, Button, EmptyState, Loader, Text } from '@/components/ui'
 import { formatDayShort, nextWorkingDays } from '@/lib/dates'
 import { mockApi, type ApiError, type DayDto, type SpotState } from '@/mocks/api'
@@ -34,13 +35,8 @@ export default function DayPage() {
   const mine = view?.spots.find((s) => s.mine && s.state === 'BOOKED')
 
   return (
-    <div>
-      <div className="page-header">
-        <div>
-          <h1>Places du jour</h1>
-          <p>{view ? `${view.freeSpots} place(s) libre(s)` : '…'}</p>
-        </div>
-      </div>
+    <Page>
+      <PageHeader title="Places du jour" subtitle={view ? `${view.freeSpots} place(s) libre(s)` : '…'} />
       <div className="row filters" role="tablist" aria-label="Jour">
         {days.map((d) => (
           <Button key={d} role="tab" aria-selected={d === date} size="small" variant={d === date ? 'primary' : 'default'} onClick={() => setDate(d)}>
@@ -72,6 +68,6 @@ export default function DayPage() {
           </ul>
         </>
       )}
-    </div>
+    </Page>
   )
 }
````

#### `frontends/parking/src/pages/LoginPage.tsx` — remplace entièrement

````tsx
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AuthLayout } from '@/components/layout'
import { Alert, Badge, Button, Field, Stack, Text } from '@/components/ui'
import { useAuth } from '@/features/auth/AuthProvider'
import { mockApi, type ApiError } from '@/mocks/api'


export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const accounts = mockApi.demoAccounts()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await mockApi.login(email, password)
      login(res.user)
      navigate('/', { replace: true })
    } catch (e) {
      setError((e as ApiError).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Parking d'entreprise" subtitle="Partage des places de parking attribuées">
      {error && <Alert tone="error">{error}</Alert>}

      <form onSubmit={onSubmit}>
        <Stack>
          <Field label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Mot de passe">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </Button>
        </Stack>
      </form>

      <div className="login__demo">
        <h2>Comptes de démonstration</h2>
        <table className="table table--compact">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Mot de passe</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.email}>
                <td>
                  {a.displayName}
                  {a.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
                  {a.note && <Text as="div" tone="muted" size="small">{a.note}</Text>}
                </td>
                <td>{a.email}</td>
                <td>
                  <code>{a.password}</code>
                </td>
                <td>
                  <Button
                    variant="ghost"
                    size="small"
                    onClick={() => {
                      setEmail(a.email)
                      setPassword(a.password)
                    }}
                  >
                    Utiliser
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Text as="p" tone="muted" size="small">Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</Text>
      </div>
    </AuthLayout>
  )
}
````

#### `frontends/parking/src/pages/MySpotPage.tsx` — remplace entièrement

````tsx
import { useEffect, useState } from 'react'
import { Page, Section } from '@/components/layout'
import { Alert, Button, Card, Loader, Stack, Text } from '@/components/ui'
import { formatDayLong, nextWorkingDays } from '@/lib/dates'
import { mockApi, type ApiError, type MeDto } from '@/mocks/api'

export default function MySpotPage() {
  const [me, setMe] = useState<MeDto | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    mockApi.mySituation().then(setMe).catch((e: ApiError) => setError(e.message))
  }, [reload])

  async function run(action: () => Promise<unknown>) {
    setError(null)
    try {
      await action()
      setSelected([])
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  if (!me) return error ? <Alert tone="error">{error}</Alert> : <Loader />
  const upcoming = nextWorkingDays(15)

  return (
    <Page narrow>
      <h1>Ma place</h1>
      {error && <Alert tone="error">{error}</Alert>}
      {me.spot ? (
        <Card>
          <Stack>
            <p>Vous êtes titulaire de la place <strong>{me.spot.number}</strong> ({me.spot.level}). Libérez-la les jours où vous êtes absent.</p>
            <div className="release-grid">
              {upcoming.map((d) => {
                const isReleased = me.releases.includes(d)
                const taken = me.releasesTaken.includes(d)
                return (
                  <label key={d} className={`release-day${isReleased ? ' release-day--released' : ''}${taken ? ' release-day--taken' : ''}`}>
                    {isReleased ? (
                      <>
                        <span>{formatDayLong(d)}</span>
                        {taken ? <Text size="small">réservée par un collègue</Text> : <Button variant="ghost" size="small" onClick={() => run(() => mockApi.takeBack(d))}>Reprendre</Button>}
                      </>
                    ) : (
                      <>
                        <input type="checkbox" checked={selected.includes(d)} onChange={(e) => setSelected(e.target.checked ? [...selected, d] : selected.filter((x) => x !== d))} />
                        <span>{formatDayLong(d)}</span>
                      </>
                    )}
                  </label>
                )
              })}
            </div>
            <Button variant="primary" disabled={selected.length === 0} onClick={() => run(() => mockApi.release(selected))}>Libérer {selected.length} jour(s)</Button>
          </Stack>
        </Card>
      ) : (
        <Text as="p" tone="muted">Vous n'avez pas de place attitrée : réservez une place libérée depuis « Places du jour ».</Text>
      )}
      <Section title="Mes réservations">
        {me.bookings.length === 0 ? <Text as="p" tone="muted">Aucune.</Text> : (
          <ul className="stack stack--small">
            {me.bookings.map((b) => (
              <li key={b.id} className="card row row--between">
                <span>{formatDayLong(b.day)} — place <strong>{b.spotNumber}</strong> ({b.level})</span>
                <Button variant="ghost" size="small" onClick={() => run(() => mockApi.cancel(b.day))}>Annuler</Button>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </Page>
  )
}
````

#### `frontends/parking/src/pages/ParkingAdminPage.tsx` — remplace entièrement

````tsx
import { useEffect, useState } from 'react'
import { Page } from '@/components/layout'
import { Alert, Button, Card, Grid, Row, Select, Stack, Text } from '@/components/ui'
import { mockApi, type ApiError, type SpotDto, type UsageDto, type UserSummary } from '@/mocks/api'

export default function ParkingAdminPage() {
  const [spots, setSpots] = useState<SpotDto[]>([])
  const [usage, setUsage] = useState<UsageDto[]>([])
  const [people, setPeople] = useState<UserSummary[]>([])
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7))
  const [number, setNumber] = useState('')
  const [level, setLevel] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    mockApi.listSpots().then(setSpots).catch((e: ApiError) => setError(e.message))
    mockApi.candidates().then(setPeople).catch(() => setPeople([]))
  }, [reload])

  useEffect(() => {
    mockApi.usage(month).then(setUsage).catch((e: ApiError) => setError(e.message))
  }, [month, reload])

  async function run(action: () => Promise<unknown>) {
    setError(null)
    try {
      await action()
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  return (
    <Page>
      <h1>Administration du parking</h1>
      {error && <Alert tone="error">{error}</Alert>}
      <Grid>
        <Card>
          <h2>Places et titulaires</h2>
          <table className="table table--compact">
            <tbody>
              {spots.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.number}</strong><Text as="div" tone="muted" size="small">{s.level}</Text></td>
                  <td>
                    <Select
                      aria-label={`Titulaire de ${s.number}`}
                      value={s.holderId ?? ''}
                      placeholder="Sans titulaire"
                      options={people.map((p) => ({ value: p.id, label: p.displayName }))}
                      onChange={(holderId) => run(() => mockApi.setHolder(s.id, holderId || null))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="row section">
            <input placeholder="Numéro (ex. C-01)" value={number} onChange={(e) => setNumber(e.target.value)} />
            <input placeholder="Niveau" value={level} onChange={(e) => setLevel(e.target.value)} />
            <Button size="small" onClick={() => run(() => mockApi.createSpot(number, level)).then(() => { setNumber(''); setLevel('') })}>Ajouter</Button>
          </div>
        </Card>
        <Card>
          <Stack gap="small">
            <Row justify="between">
              <h2>Utilisation</h2>
              <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
            </Row>
            {usage.map((u) => (
              <div key={u.spotId} className="usage-row">
                <strong>{u.number}</strong>
                <progress className="progress" value={u.rate} max={100} />
                <span className="num">{u.rate} % ({u.usedDays}/{u.workingDays} j)</span>
              </div>
            ))}
          </Stack>
        </Card>
      </Grid>
    </Page>
  )
}
````

#### `frontends/parking/src/styles/main.scss` — remplace entièrement

````scss
// ==========================================================================
// Parking d'entreprise — styles globaux.
// Les variables (couleurs, espacements…) sont dans _tokens.scss.
// Ordre : reset, mise en page, éléments communs, puis une section par page.
// ==========================================================================

@use 'sass:color';
@use 'tokens' as *;

// ---------- Reset ----------

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
}

body {
  font-family: $font;
  font-size: 15px;
  line-height: 1.5;
  color: $text;
  background: $bg;
  -webkit-font-smoothing: antialiased;
}

h1,
h2,
h3,
h4,
p {
  margin: 0;
}

h1 {
  font-size: 1.6rem;
  line-height: 1.25;
}

h2 {
  font-size: 1.2rem;
}

h3 {
  font-size: 1.05rem;
}

a {
  color: $accent;
}

button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
}

code {
  font-family: $mono;
  font-size: 0.9em;
  background: $bg;
  padding: 0 $space-1;
  border-radius: 4px;
}

ul {
  margin: 0;
  padding-left: 1.2rem;
}

// ---------- Éléments communs ----------

.table {
  width: 100%;
  border-collapse: collapse;
  background: $surface;

  th,
  td {
    text-align: left;
    padding: $space-3;
    border-bottom: 1px solid $border;
    vertical-align: middle;
  }

  th {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: $text-muted;
    font-weight: 600;
  }

  tr:last-child td {
    border-bottom: none;
  }

  &--compact {
    font-size: 0.85rem;

    th,
    td {
      padding: $space-2;
    }
  }
}

// barre de progression native : la largeur vient des attributs value / max (pas de style inline)
progress.progress {
  appearance: none;
  -webkit-appearance: none;
  display: block;
  width: 100%;
  height: 8px;
  border: none;
  border-radius: 999px;
  background: $bg;
  color: $accent;
  overflow: hidden;

  &::-webkit-progress-bar {
    background: $bg;
    border-radius: 999px;
  }

  &::-webkit-progress-value {
    background: $accent;
    border-radius: 999px;
    transition: width 0.3s;
  }

  &::-moz-progress-bar {
    background: $accent;
    border-radius: 999px;
  }
}

// ---------- Page : Connexion ----------

.login {
  &__demo {
    border-top: 1px solid $border;
    padding-top: $space-4;

    h2 {
      font-size: 0.95rem;
      margin-bottom: $space-2;
    }

    .table {
      margin-bottom: $space-2;
    }
  }
}

// ---------- Éléments partagés par les pages ----------

.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

// ---------- Page : Places du jour ----------

.parking {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: $space-3;
}

.spot {
  border: 2px solid $border;
  border-radius: $radius;
  padding: $space-3;
  display: flex;
  flex-direction: column;
  gap: $space-1;
  background: $surface;
  min-height: 140px;

  &__number {
    font-size: 1.4rem;
    font-weight: 800;
  }

  &--free,
  &--released {
    border-color: $success;
    background: $success-soft;
  }

  &--holder,
  &--booked {
    background: $bg;
    color: $text-muted;
  }

  &--mine {
    border-color: $accent;
    background: $accent-soft;
    color: $text;
  }
}

// ---------- Page : Ma place ----------

.release-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: $space-2;
}

.release-day {
  display: flex;
  align-items: center;
  gap: $space-2;
  justify-content: space-between;
  border: 1px solid $border;
  border-radius: $radius-small;
  padding: $space-2 $space-3;
  cursor: pointer;

  &--released {
    background: $success-soft;
    border-color: $success;
  }

  &--taken {
    background: $info-soft;
    border-color: $info;
  }
}

// ---------- Page : Administration ----------

.usage-row {
  display: grid;
  grid-template-columns: 60px 1fr 150px;
  gap: $space-3;
  align-items: center;
}

.filters {
  flex-wrap: wrap;
  margin-bottom: $space-4;
}
````


**Vérifier** : build, lint:styles, build-storybook (42 stories), e2e (13 passed), comparaison visuelle (5 passed).

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
feat(layout): primitives et gabarits de mise en page

Primitives génériques (components/ui) :
- Stack (empilement vertical), Row (alignement en ligne), Grid (deux
  colonnes, une seule sur petit écran), Card (surface bordée)

Gabarits d'écran (components/layout) :
- AppLayout : en-tête (marque, navigation, utilisateur) + contenu ; la
  navigation est une donnée (NavItem[]). app/AppLayout.tsx garde son rôle
  de branchement : il lit la session et construit la navigation selon le
  rôle, le rendu est délégué au gabarit
- AuthLayout : carte centrée de la page de connexion
- Page (narrow) et PageHeader (titre + résumé « N place(s) libre(s) »)
- Section : section titrée (« Mes réservations »)

Les styles correspondants quittent main.scss. Page n'impose aucun
espacement : dans ce front, les marges viennent des blocs eux-mêmes et
le rendu d'origine est conservé. Il reste quelques classes dans les
pages (plan du parking, jours à libérer, tableau, utilisation) : elles
partent avec les composants d'affichage et métier.

Rendu vérifié identique (0 pixel d'écart) et tests E2E au vert.
EOF
git push
```

---

## Étape 9 — Composants d'affichage

**Objectif** : Table, List et ProgressBar.

- **Table\<T\>** : tableau décrit par ses colonnes (`key`, `header`, `render`), générique et typé sur la ligne affichée. Si **aucune** colonne n'a de `header`, il n'y a pas de ligne d'en-tête : c'est le cas du tableau des places de l'administration, qui n'en avait pas. Variante `compact`.
- **List\<T\>** : liste sans puces, éléments espacés (mes réservations). Le retrait à gauche hérité de `ul` (styles globaux) est volontairement conservé : c'est le rendu d'origine.
- **ProgressBar** : `<progress>` natif fin et arrondi ; `label` obligatoire (nom accessible, « Utilisation de A-01 ») ; la largeur vient de `value` / `max`, sans style inline.

Le tableau des comptes de démonstration passe lui aussi par `Table`.

#### `frontends/parking/src/components/ui/List/List.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

// le retrait à gauche de <ul> (styles globaux) est conservé : c'est le rendu d'origine
.list {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  list-style: none;
}
````

#### `frontends/parking/src/components/ui/List/List.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card/Card'
import { List } from './List'

const days = ['lundi 14 décembre', 'mardi 15 décembre', 'jeudi 17 décembre']

const meta = {
  title: 'UI/List',
  component: List<string>,
  args: { items: days, getKey: (d: string) => d, renderItem: (d: string) => <Card>{d}</Card> },
} satisfies Meta<typeof List<string>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = { args: { items: [] } }
````

#### `frontends/parking/src/components/ui/List/List.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './List.scss'

export interface ListProps<T> {
  items: T[]
  /** Clé unique d'un élément. */
  getKey: (item: T) => string
  /** Contenu d'un élément de la liste. */
  renderItem: (item: T) => ReactNode
}

/** Liste verticale sans puces, éléments légèrement espacés (ex. une carte par élément). */
export function List<T>({ items, getKey, renderItem }: ListProps<T>) {
  return (
    <ul className="list">
      {items.map((item) => (
        <li key={getKey(item)}>{renderItem(item)}</li>
      ))}
    </ul>
  )
}
````

#### `frontends/parking/src/components/ui/ProgressBar/ProgressBar.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

// barre de progression native : la largeur vient des attributs value / max (pas de style inline)
.progress-bar {
  appearance: none;
  -webkit-appearance: none;
  display: block;
  width: 100%;
  height: 8px;
  border: none;
  border-radius: 999px;
  background: $bg;
  color: $accent;
  overflow: hidden;

  &::-webkit-progress-bar {
    background: $bg;
    border-radius: 999px;
  }

  &::-webkit-progress-value {
    background: $accent;
    border-radius: 999px;
    transition: width 0.3s;
  }

  &::-moz-progress-bar {
    background: $accent;
    border-radius: 999px;
  }
}
````

#### `frontends/parking/src/components/ui/ProgressBar/ProgressBar.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProgressBar } from './ProgressBar'

const meta = {
  title: 'UI/ProgressBar',
  component: ProgressBar,
  decorators: [(Story) => <div style={{ maxWidth: 240 }}><Story /></div>],
  args: { value: 96, max: 100, label: 'Utilisation de A-01' },
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = { args: { value: 0 } }

export const Full: Story = { args: { value: 100 } }
````

#### `frontends/parking/src/components/ui/ProgressBar/ProgressBar.tsx` — nouveau

````tsx
import './ProgressBar.scss'

export interface ProgressBarProps {
  value: number
  max: number
  /** Nom lu par les lecteurs d'écran (« Utilisation de A-01 »). */
  label: string
}

/** Barre de progression fine et arrondie (`<progress>` natif : la largeur vient de value / max, pas de style inline). */
export function ProgressBar({ value, max, label }: ProgressBarProps) {
  return <progress className="progress-bar" value={value} max={max} aria-label={label} />
}
````

#### `frontends/parking/src/components/ui/Table/Table.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.table {
  width: 100%;
  border-collapse: collapse;
  background: $surface;

  th,
  td {
    text-align: left;
    padding: $space-3;
    border-bottom: 1px solid $border;
    vertical-align: middle;
  }

  th {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: $text-muted;
    font-weight: 600;
  }

  tr:last-child td {
    border-bottom: none;
  }

  &--compact {
    font-size: 0.85rem;

    th,
    td {
      padding: $space-2;
    }
  }
}
````

#### `frontends/parking/src/components/ui/Table/Table.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../Badge/Badge'
import { Text } from '../Text/Text'
import { Table, type TableColumn } from './Table'

interface Spot {
  id: string
  number: string
  level: string
  holder: string | null
}

const spots: Spot[] = [
  { id: '1', number: 'A-01', level: 'Sous-sol -1', holder: 'Hugo Titulaire' },
  { id: '2', number: 'A-02', level: 'Sous-sol -1', holder: 'Inès Titulaire' },
  { id: '3', number: 'B-01', level: 'Sous-sol -2', holder: null },
]

const columns: TableColumn<Spot>[] = [
  { key: 'number', header: 'Place', render: (s) => <strong>{s.number}</strong> },
  { key: 'level', header: 'Niveau', render: (s) => s.level },
  { key: 'holder', header: 'Titulaire', render: (s) => s.holder ?? <Badge>libre</Badge> },
]

// Story générique : Table<T> est typée sur la ligne, Storybook ne peut pas inférer T.
const meta = {
  title: 'UI/Table',
  component: Table<Spot>,
  args: { columns, rows: spots, rowKey: (s: Spot) => s.id },
} satisfies Meta<typeof Table<Spot>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Compact: Story = { args: { compact: true } }

/** Sans en-têtes : pas de ligne d'en-tête (liste des places de l'administration). */
export const WithoutHeader: Story = {
  args: {
    compact: true,
    columns: [
      { key: 'spot', render: (s) => <><strong>{s.number}</strong><Text as="div" tone="muted" size="small">{s.level}</Text></> },
      { key: 'holder', render: (s) => s.holder ?? 'Sans titulaire' },
    ],
  },
}

export const Empty: Story = { args: { rows: [] } }
````

#### `frontends/parking/src/components/ui/Table/Table.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import './Table.scss'

export interface TableColumn<T> {
  /** Identifiant unique de la colonne. */
  key: string
  /** En-tête de colonne ; si aucune colonne n'en a, le tableau n'a pas de ligne d'en-tête. */
  header?: ReactNode
  /** Contenu de la cellule pour une ligne. */
  render: (row: T) => ReactNode
}

export interface TableProps<T> {
  columns: TableColumn<T>[]
  rows: T[]
  /** Clé unique d'une ligne (identifiant de l'élément). */
  rowKey: (row: T) => string
  /** Cellules resserrées et texte plus petit (tableaux dans une carte). */
  compact?: boolean
}

/** Tableau de données décrit par ses colonnes, typé sur la ligne affichée. */
export function Table<T>({ columns, rows, rowKey, compact = false }: TableProps<T>) {
  const hasHeader = columns.some((c) => c.header !== undefined)
  return (
    <table className={cx('table', compact && 'table--compact')}>
      {hasHeader && (
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.header}</th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((row) => (
          <tr key={rowKey(row)}>
            {columns.map((c) => (
              <td key={c.key}>{c.render(row)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
````

#### `frontends/parking/src/components/ui/index.ts` — remplace entièrement

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (parking, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { EmptyState, type EmptyStateProps } from './EmptyState/EmptyState'
export { Loader, type LoaderProps } from './Loader/Loader'
export { Text, type TextProps } from './Text/Text'
export { Field, type FieldProps } from './Field/Field'
export { Select, type SelectOption, type SelectProps } from './Select/Select'
export { Card, type CardProps } from './Card/Card'
export { Grid, type GridProps } from './Grid/Grid'
export { Row, type RowProps } from './Row/Row'
export { Stack, type StackProps } from './Stack/Stack'
export { List, type ListProps } from './List/List'
export { ProgressBar, type ProgressBarProps } from './ProgressBar/ProgressBar'
export { Table, type TableColumn, type TableProps } from './Table/Table'
````

#### `frontends/parking/src/pages/LoginPage.tsx` — remplace entièrement

````tsx
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AuthLayout } from '@/components/layout'
import { Alert, Badge, Button, Field, Stack, Table, Text } from '@/components/ui'
import { useAuth } from '@/features/auth/AuthProvider'
import { mockApi, type ApiError } from '@/mocks/api'


export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const accounts = mockApi.demoAccounts()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await mockApi.login(email, password)
      login(res.user)
      navigate('/', { replace: true })
    } catch (e) {
      setError((e as ApiError).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Parking d'entreprise" subtitle="Partage des places de parking attribuées">
      {error && <Alert tone="error">{error}</Alert>}

      <form onSubmit={onSubmit}>
        <Stack>
          <Field label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Mot de passe">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </Button>
        </Stack>
      </form>

      <div className="login__demo">
        <h2>Comptes de démonstration</h2>
        <Table
          compact
          rows={accounts}
          rowKey={(a) => a.email}
          columns={[
            {
              key: 'name',
              header: 'Nom',
              render: (a) => (
                <>
                  {a.displayName}
                  {a.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
                  {a.note && <Text as="div" tone="muted" size="small">{a.note}</Text>}
                </>
              ),
            },
            { key: 'email', header: 'Email', render: (a) => a.email },
            { key: 'password', header: 'Mot de passe', render: (a) => <code>{a.password}</code> },
            {
              key: 'use',
              render: (a) => (
                <Button
                  variant="ghost"
                  size="small"
                  onClick={() => {
                    setEmail(a.email)
                    setPassword(a.password)
                  }}
                >
                  Utiliser
                </Button>
              ),
            },
          ]}
        />
        <Text as="p" tone="muted" size="small">Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</Text>
      </div>
    </AuthLayout>
  )
}
````

#### `frontends/parking/src/pages/MySpotPage.tsx` — modification (diff)

````diff
@@ -1,6 +1,6 @@
 import { useEffect, useState } from 'react'
 import { Page, Section } from '@/components/layout'
-import { Alert, Button, Card, Loader, Stack, Text } from '@/components/ui'
+import { Alert, Button, Card, List, Loader, Row, Stack, Text } from '@/components/ui'
 import { formatDayLong, nextWorkingDays } from '@/lib/dates'
 import { mockApi, type ApiError, type MeDto } from '@/mocks/api'
 
@@ -66,14 +66,18 @@ export default function MySpotPage() {
       )}
       <Section title="Mes réservations">
         {me.bookings.length === 0 ? <Text as="p" tone="muted">Aucune.</Text> : (
-          <ul className="stack stack--small">
-            {me.bookings.map((b) => (
-              <li key={b.id} className="card row row--between">
-                <span>{formatDayLong(b.day)} — place <strong>{b.spotNumber}</strong> ({b.level})</span>
-                <Button variant="ghost" size="small" onClick={() => run(() => mockApi.cancel(b.day))}>Annuler</Button>
-              </li>
-            ))}
-          </ul>
+          <List
+            items={me.bookings}
+            getKey={(b) => b.id}
+            renderItem={(b) => (
+              <Card>
+                <Row justify="between">
+                  <span>{formatDayLong(b.day)} — place <strong>{b.spotNumber}</strong> ({b.level})</span>
+                  <Button variant="ghost" size="small" onClick={() => run(() => mockApi.cancel(b.day))}>Annuler</Button>
+                </Row>
+              </Card>
+            )}
+          />
         )}
       </Section>
     </Page>
````

#### `frontends/parking/src/pages/ParkingAdminPage.tsx` — modification (diff)

````diff
@@ -1,6 +1,6 @@
 import { useEffect, useState } from 'react'
 import { Page } from '@/components/layout'
-import { Alert, Button, Card, Grid, Row, Select, Stack, Text } from '@/components/ui'
+import { Alert, Button, Card, Grid, ProgressBar, Row, Select, Stack, Table, Text } from '@/components/ui'
 import { mockApi, type ApiError, type SpotDto, type UsageDto, type UserSummary } from '@/mocks/api'
 
 export default function ParkingAdminPage() {
@@ -40,24 +40,26 @@ export default function ParkingAdminPage() {
       <Grid>
         <Card>
           <h2>Places et titulaires</h2>
-          <table className="table table--compact">
-            <tbody>
-              {spots.map((s) => (
-                <tr key={s.id}>
-                  <td><strong>{s.number}</strong><Text as="div" tone="muted" size="small">{s.level}</Text></td>
-                  <td>
-                    <Select
-                      aria-label={`Titulaire de ${s.number}`}
-                      value={s.holderId ?? ''}
-                      placeholder="Sans titulaire"
-                      options={people.map((p) => ({ value: p.id, label: p.displayName }))}
-                      onChange={(holderId) => run(() => mockApi.setHolder(s.id, holderId || null))}
-                    />
-                  </td>
-                </tr>
-              ))}
-            </tbody>
-          </table>
+          <Table
+            compact
+            rows={spots}
+            rowKey={(s) => s.id}
+            columns={[
+              { key: 'spot', render: (s) => <><strong>{s.number}</strong><Text as="div" tone="muted" size="small">{s.level}</Text></> },
+              {
+                key: 'holder',
+                render: (s) => (
+                  <Select
+                    aria-label={`Titulaire de ${s.number}`}
+                    value={s.holderId ?? ''}
+                    placeholder="Sans titulaire"
+                    options={people.map((p) => ({ value: p.id, label: p.displayName }))}
+                    onChange={(holderId) => run(() => mockApi.setHolder(s.id, holderId || null))}
+                  />
+                ),
+              },
+            ]}
+          />
           <div className="row section">
             <input placeholder="Numéro (ex. C-01)" value={number} onChange={(e) => setNumber(e.target.value)} />
             <input placeholder="Niveau" value={level} onChange={(e) => setLevel(e.target.value)} />
@@ -73,7 +75,7 @@ export default function ParkingAdminPage() {
             {usage.map((u) => (
               <div key={u.spotId} className="usage-row">
                 <strong>{u.number}</strong>
-                <progress className="progress" value={u.rate} max={100} />
+                <ProgressBar value={u.rate} max={100} label={`Utilisation de ${u.number}`} />
                 <span className="num">{u.rate} % ({u.usedDays}/{u.workingDays} j)</span>
               </div>
             ))}
````

#### `frontends/parking/src/styles/main.scss` — modification (diff)

````diff
@@ -76,73 +76,6 @@ ul {
   padding-left: 1.2rem;
 }
 
-// ---------- Éléments communs ----------
-
-.table {
-  width: 100%;
-  border-collapse: collapse;
-  background: $surface;
-
-  th,
-  td {
-    text-align: left;
-    padding: $space-3;
-    border-bottom: 1px solid $border;
-    vertical-align: middle;
-  }
-
-  th {
-    font-size: 0.8rem;
-    text-transform: uppercase;
-    letter-spacing: 0.03em;
-    color: $text-muted;
-    font-weight: 600;
-  }
-
-  tr:last-child td {
-    border-bottom: none;
-  }
-
-  &--compact {
-    font-size: 0.85rem;
-
-    th,
-    td {
-      padding: $space-2;
-    }
-  }
-}
-
-// barre de progression native : la largeur vient des attributs value / max (pas de style inline)
-progress.progress {
-  appearance: none;
-  -webkit-appearance: none;
-  display: block;
-  width: 100%;
-  height: 8px;
-  border: none;
-  border-radius: 999px;
-  background: $bg;
-  color: $accent;
-  overflow: hidden;
-
-  &::-webkit-progress-bar {
-    background: $bg;
-    border-radius: 999px;
-  }
-
-  &::-webkit-progress-value {
-    background: $accent;
-    border-radius: 999px;
-    transition: width 0.3s;
-  }
-
-  &::-moz-progress-bar {
-    background: $accent;
-    border-radius: 999px;
-  }
-}
-
 // ---------- Page : Connexion ----------
 
 .login {
````


**Vérifier** : build, lint:styles, build-storybook, e2e (13 passed), comparaison visuelle (5 passed).

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
feat(ui): composants d'affichage Table, List, ProgressBar

- Table<T> : tableau décrit par ses colonnes (key, header, render),
  générique et typé sur la ligne affichée ; sans en-têtes, pas de ligne
  d'en-tête (liste des places de l'administration) ; variante compacte
- List<T> : liste sans puces, éléments espacés (mes réservations)
- ProgressBar : <progress> natif fin et arrondi, nom accessible
  obligatoire (« Utilisation de A-01 »), largeur pilotée par value / max

Les pages n'écrivent plus de <table>, de <ul className> ni de
<progress className> ; les règles .table et progress.progress quittent
main.scss.

Rendu vérifié identique (0 pixel d'écart) et tests E2E au vert.
EOF
git push
```

---

## Étape 10 — Composants métier du parking

**Objectif** : les composants spécialisés, dans `src/features/parking/components/`. Ils reçoivent les données et remontent les actions, **sans appel réseau**.

- **DayTabs** : onglets de choix du jour (`role="tablist"`, boutons `role="tab"`).
- **ParkingMap / SpotCard** : plan du parking, une case par place ; couleur selon l'état (libre, occupée, la mienne). Le bouton « Réserver » n'apparaît que si `onBook` est fourni.
- **ReleaseCalendar** : jours à libérer (cases à cocher), jours libérés à reprendre, jours déjà réservés par un collègue. **Correction** : un jour libéré n'est plus un `<label>` ; avant, cliquer sur sa date déclenchait « Reprendre » (le bouton était le contrôle du label).
- **SpotHolderTable** : places et titulaires, spécialisation de `Table` + `Select`.
- **SpotForm** : ajout d'une place, dans un vrai `<form>` (Entrée valide). Les champs gardent leurs `placeholder` (les tests les utilisent) et reçoivent un `aria-label`. La saisie est vidée après l'envoi, **sauf** si `onSubmit` renvoie `false` : ici rien ne change encore (le bouchon renvoie toujours `undefined`), l'étape 11 s'en servira pour garder la saisie en cas d'erreur.
- **UsageList** : taux d'utilisation (ProgressBar + valeurs alignées).
- `fixtures.ts` : données fixes pour les stories (dates figées).

Les composants métier importent encore leurs types depuis `@/mocks/api` ; ils pointeront vers `@/features/parking/api` à l'étape 11. Après cette étape, **aucune page ne porte de classe CSS**, sauf le bloc des comptes de démonstration (retiré à l'étape 11) ; `main.scss` ne contient plus que le reset et ce bloc.

#### `frontends/parking/src/features/parking/components/DayTabs/DayTabs.scss` — nouveau

````scss
@use '../../../../styles/tokens' as *;

.day-tabs {
  display: flex;
  align-items: center;
  gap: $space-3;
  flex-wrap: wrap;
  margin-bottom: $space-4;
}
````

#### `frontends/parking/src/features/parking/components/DayTabs/DayTabs.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { WEEK } from '../fixtures'
import { DayTabs } from './DayTabs'

const meta = {
  title: 'Parking/DayTabs',
  component: DayTabs,
  args: { days: WEEK, value: WEEK[1], onChange: fn() },
} satisfies Meta<typeof DayTabs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Aujourd'hui (samedi) sélectionné. */
export const FirstSelected: Story = { args: { value: WEEK[0] } }
````

#### `frontends/parking/src/features/parking/components/DayTabs/DayTabs.tsx` — nouveau

````tsx
import { Button } from '@/components/ui'
import { formatDayShort } from '@/lib/dates'
import './DayTabs.scss'

export interface DayTabsProps {
  /** Jours proposés (AAAA-MM-JJ), dans l'ordre d'affichage. */
  days: string[]
  /** Jour sélectionné. */
  value: string
  onChange: (day: string) => void
}

/** Onglets de choix du jour (« lun. 14 déc. »…) ; le jour sélectionné est mis en évidence. */
export function DayTabs({ days, value, onChange }: DayTabsProps) {
  return (
    <div className="day-tabs" role="tablist" aria-label="Jour">
      {days.map((d) => (
        <Button key={d} role="tab" aria-selected={d === value} size="small" variant={d === value ? 'primary' : 'default'} onClick={() => onChange(d)}>
          {formatDayShort(d)}
        </Button>
      ))}
    </div>
  )
}
````

#### `frontends/parking/src/features/parking/components/ParkingMap/ParkingMap.scss` — nouveau

````scss
@use '../../../../styles/tokens' as *;

.parking-map {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: $space-3;
}
````

#### `frontends/parking/src/features/parking/components/ParkingMap/ParkingMap.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DAY_SPOTS, DAY_SPOTS_MINE } from '../fixtures'
import { ParkingMap } from './ParkingMap'

const meta = {
  title: 'Parking/ParkingMap',
  component: ParkingMap,
  args: { spots: DAY_SPOTS, onBook: fn() },
} satisfies Meta<typeof ParkingMap>

export default meta
type Story = StoryObj<typeof meta>

export const Bookable: Story = {}

/** L'utilisateur a déjà sa place (A-01) : plus de bouton « Réserver ». */
export const AlreadyBooked: Story = { args: { spots: DAY_SPOTS_MINE, onBook: undefined } }

export const Empty: Story = { args: { spots: [] } }
````

#### `frontends/parking/src/features/parking/components/ParkingMap/ParkingMap.tsx` — nouveau

````tsx
import type { SpotDayDto } from '@/mocks/api'
import { SpotCard } from './SpotCard'
import './ParkingMap.scss'

export interface ParkingMapProps {
  /** Situation de chaque place pour le jour affiché. */
  spots: SpotDayDto[]
  /** Si fourni, les places libres proposent « Réserver » ; à omettre si l'utilisateur a déjà une place ce jour-là. */
  onBook?: (spot: SpotDayDto) => void
}

/** Plan du parking pour un jour : une case par place, autant de colonnes que la largeur le permet. */
export function ParkingMap({ spots, onBook }: ParkingMapProps) {
  return (
    <ul className="parking-map">
      {spots.map((s) => (
        <SpotCard key={s.spotId} spot={s} onBook={onBook && (() => onBook(s))} />
      ))}
    </ul>
  )
}
````

#### `frontends/parking/src/features/parking/components/ParkingMap/SpotCard.scss` — nouveau

````scss
@use '../../../../styles/tokens' as *;

.spot {
  border: 2px solid $border;
  border-radius: $radius;
  padding: $space-3;
  display: flex;
  flex-direction: column;
  gap: $space-1;
  background: $surface;
  min-height: 140px;

  &__number {
    font-size: 1.4rem;
    font-weight: 800;
  }

  &--free,
  &--released {
    border-color: $success;
    background: $success-soft;
  }

  &--holder,
  &--booked {
    background: $bg;
    color: $text-muted;
  }

  &--mine {
    border-color: $accent;
    background: $accent-soft;
    color: $text;
  }
}
````

#### `frontends/parking/src/features/parking/components/ParkingMap/SpotCard.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DAY_SPOTS, DAY_SPOTS_MINE } from '../fixtures'
import { SpotCard } from './SpotCard'

const meta = {
  title: 'Parking/SpotCard',
  component: SpotCard,
  // élément de liste : rendu dans une liste de la largeur d'une case du plan
  decorators: [(Story) => <ul style={{ listStyle: 'none', padding: 0, width: 160 }}><Story /></ul>],
  args: { spot: DAY_SPOTS[3], onBook: fn() },
} satisfies Meta<typeof SpotCard>

export default meta
type Story = StoryObj<typeof meta>

export const Free: Story = {}

/** Libérée par son titulaire : réservable. */
export const Released: Story = { args: { spot: DAY_SPOTS[2] } }

export const HolderPresent: Story = { args: { spot: DAY_SPOTS[1] } }

export const BookedByColleague: Story = { args: { spot: DAY_SPOTS[0] } }

/** Réservée par l'utilisateur connecté. */
export const Mine: Story = { args: { spot: DAY_SPOTS_MINE[0] } }

/** Sans onBook (l'utilisateur a déjà une place ce jour-là) : pas de bouton. */
export const NotBookable: Story = { args: { onBook: undefined } }
````

#### `frontends/parking/src/features/parking/components/ParkingMap/SpotCard.tsx` — nouveau

````tsx
import { Button, Text } from '@/components/ui'
import { cx } from '@/lib/cx'
import type { SpotDayDto, SpotState } from '@/mocks/api'
import './SpotCard.scss'

const LABELS: Record<SpotState, string> = { HOLDER: 'Titulaire présent', RELEASED: 'Libérée', FREE: 'Libre', BOOKED: 'Réservée' }

export interface SpotCardProps {
  /** Situation de la place pour le jour affiché. */
  spot: SpotDayDto
  /** Si fourni et la place est libre (FREE ou RELEASED), affiche le bouton « Réserver ». */
  onBook?: () => void
}

/**
 * Case d'une place sur le plan : numéro, niveau, état, occupant.
 * Couleur selon l'état : vert si libre, gris si occupée, bleu si c'est la place de l'utilisateur.
 * Élément de liste : à placer dans un ParkingMap.
 */
export function SpotCard({ spot, onBook }: SpotCardProps) {
  const free = spot.state === 'FREE' || spot.state === 'RELEASED'
  return (
    <li className={cx('spot', `spot--${spot.state.toLowerCase()}`, spot.mine && 'spot--mine')}>
      <span className="spot__number">{spot.number}</span>
      <Text size="small">{spot.level}</Text>
      <Text size="small">{LABELS[spot.state]}</Text>
      {spot.occupantName && <Text size="small" strong>{spot.occupantName}</Text>}
      {free && onBook && (
        <Button variant="primary" size="small" onClick={onBook}>
          Réserver
        </Button>
      )}
    </li>
  )
}
````

#### `frontends/parking/src/features/parking/components/ReleaseCalendar/ReleaseCalendar.scss` — nouveau

````scss
@use '../../../../styles/tokens' as *;

.release-calendar {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: $space-2;
}

.release-day {
  display: flex;
  align-items: center;
  gap: $space-2;
  justify-content: space-between;
  border: 1px solid $border;
  border-radius: $radius-small;
  padding: $space-2 $space-3;
  cursor: pointer;

  &--released {
    background: $success-soft;
    border-color: $success;
    cursor: default;
  }

  &--taken {
    background: $info-soft;
    border-color: $info;
  }
}
````

#### `frontends/parking/src/features/parking/components/ReleaseCalendar/ReleaseCalendar.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { WEEK } from '../fixtures'
import { ReleaseCalendar } from './ReleaseCalendar'

const DAYS = WEEK.slice(1)

const meta = {
  title: 'Parking/ReleaseCalendar',
  component: ReleaseCalendar,
  args: { days: DAYS, released: [DAYS[0], DAYS[1]], taken: [DAYS[0]], selected: [], onSelectedChange: fn(), onTakeBack: fn() },
} satisfies Meta<typeof ReleaseCalendar>

export default meta
type Story = StoryObj<typeof meta>

/** Un jour libéré et réservé par un collègue, un jour libéré encore libre, les autres à cocher. */
export const Default: Story = {}

export const NothingReleased: Story = { args: { released: [], taken: [] } }

export const WithSelection: Story = { args: { selected: [DAYS[2], DAYS[4]] } }

export const Disabled: Story = { args: { selected: [DAYS[2]], disabled: true } }

/** Cases réellement cochables (état local de la story). */
export const Interactive: Story = {
  render: function Render(args) {
    const [selected, setSelected] = useState<string[]>([])
    return <ReleaseCalendar {...args} selected={selected} onSelectedChange={setSelected} />
  },
}
````

#### `frontends/parking/src/features/parking/components/ReleaseCalendar/ReleaseCalendar.tsx` — nouveau

````tsx
import { Button, Text } from '@/components/ui'
import { cx } from '@/lib/cx'
import { formatDayLong } from '@/lib/dates'
import './ReleaseCalendar.scss'

export interface ReleaseCalendarProps {
  /** Jours ouvrés proposés (AAAA-MM-JJ). */
  days: string[]
  /** Jours déjà libérés : ils proposent « Reprendre ». */
  released: string[]
  /** Jours libérés déjà réservés par un collègue : ni case, ni « Reprendre ». */
  taken: string[]
  /** Jours cochés, pas encore libérés. */
  selected: string[]
  onSelectedChange: (days: string[]) => void
  onTakeBack: (day: string) => void
  /** Désactive les cases et les boutons (envoi en cours). */
  disabled?: boolean
}

/** Calendrier du titulaire : cocher les jours d'absence à libérer, reprendre un jour libéré tant que personne ne l'a réservé. */
export function ReleaseCalendar({ days, released, taken, selected, onSelectedChange, onTakeBack, disabled = false }: ReleaseCalendarProps) {
  function toggle(day: string, checked: boolean) {
    onSelectedChange(checked ? [...selected, day] : selected.filter((d) => d !== day))
  }

  return (
    <div className="release-calendar">
      {days.map((d) => {
        if (!released.includes(d)) {
          return (
            <label key={d} className="release-day">
              <input type="checkbox" checked={selected.includes(d)} disabled={disabled} onChange={(e) => toggle(d, e.target.checked)} />
              <span>{formatDayLong(d)}</span>
            </label>
          )
        }
        const isTaken = taken.includes(d)
        // pas un <label> : un clic sur la date ne doit pas déclencher « Reprendre »
        return (
          <div key={d} className={cx('release-day', 'release-day--released', isTaken && 'release-day--taken')}>
            <span>{formatDayLong(d)}</span>
            {isTaken ? (
              <Text size="small">réservée par un collègue</Text>
            ) : (
              <Button variant="ghost" size="small" disabled={disabled} onClick={() => onTakeBack(d)}>
                Reprendre
              </Button>
            )}
          </div>
        )
      })}
    </div>
  )
}
````

#### `frontends/parking/src/features/parking/components/SpotForm/SpotForm.scss` — nouveau

````scss
@use '../../../../styles/tokens' as *;

.spot-form {
  display: flex;
  align-items: center;
  gap: $space-3;
  flex-wrap: wrap;
  margin-top: $space-6;
}
````

#### `frontends/parking/src/features/parking/components/SpotForm/SpotForm.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SpotForm } from './SpotForm'

const meta = {
  title: 'Parking/SpotForm',
  component: SpotForm,
  args: { onSubmit: fn(async () => true) },
} satisfies Meta<typeof SpotForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Pending: Story = { args: { pending: true } }
````

#### `frontends/parking/src/features/parking/components/SpotForm/SpotForm.tsx` — nouveau

````tsx
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui'
import './SpotForm.scss'

export interface SpotFormProps {
  /** Création demandée ; si la promesse renvoie `false` (échec), la saisie est conservée, sinon elle est vidée. */
  onSubmit: (number: string, level: string) => Promise<unknown>
  /** Envoi en cours : le bouton est désactivé. */
  pending?: boolean
}

/** Ajout d'une place : numéro (ex. C-01) et niveau, sur une ligne. */
export function SpotForm({ onSubmit, pending = false }: SpotFormProps) {
  const [number, setNumber] = useState('')
  const [level, setLevel] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if ((await onSubmit(number, level)) === false) return
    setNumber('')
    setLevel('')
  }

  return (
    <form className="spot-form" onSubmit={submit}>
      <input aria-label="Numéro de la place" placeholder="Numéro (ex. C-01)" value={number} onChange={(e) => setNumber(e.target.value)} />
      <input aria-label="Niveau" placeholder="Niveau" value={level} onChange={(e) => setLevel(e.target.value)} />
      <Button type="submit" size="small" disabled={pending}>
        Ajouter
      </Button>
    </form>
  )
}
````

#### `frontends/parking/src/features/parking/components/SpotHolderTable/SpotHolderTable.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Card } from '@/components/ui'
import { PEOPLE, SPOTS } from '../fixtures'
import { SpotHolderTable } from './SpotHolderTable'

const meta = {
  title: 'Parking/SpotHolderTable',
  component: SpotHolderTable,
  decorators: [(Story) => <div style={{ maxWidth: 520 }}><Card><Story /></Card></div>],
  args: { spots: SPOTS, people: PEOPLE, onHolderChange: fn() },
} satisfies Meta<typeof SpotHolderTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }
````

#### `frontends/parking/src/features/parking/components/SpotHolderTable/SpotHolderTable.tsx` — nouveau

````tsx
import { Select, Table, Text } from '@/components/ui'
import type { SpotDto, UserSummary } from '@/mocks/api'

export interface SpotHolderTableProps {
  spots: SpotDto[]
  /** Personnes à qui une place peut être attribuée. */
  people: UserSummary[]
  /** Nouveau titulaire choisi (`null` = sans titulaire). */
  onHolderChange: (spot: SpotDto, holderId: string | null) => void
  /** Désactive les listes (envoi en cours). */
  disabled?: boolean
}

/** Places du parking avec leur titulaire, modifiable directement dans la liste (spécialisation de Table). */
export function SpotHolderTable({ spots, people, onHolderChange, disabled = false }: SpotHolderTableProps) {
  const options = people.map((p) => ({ value: p.id, label: p.displayName }))
  return (
    <Table
      compact
      rows={spots}
      rowKey={(s) => s.id}
      columns={[
        {
          key: 'spot',
          render: (s) => (
            <>
              <strong>{s.number}</strong>
              <Text as="div" tone="muted" size="small">{s.level}</Text>
            </>
          ),
        },
        {
          key: 'holder',
          render: (s) => (
            <Select
              aria-label={`Titulaire de ${s.number}`}
              value={s.holderId ?? ''}
              placeholder="Sans titulaire"
              options={options}
              disabled={disabled}
              onChange={(holderId) => onHolderChange(s, holderId || null)}
            />
          ),
        },
      ]}
    />
  )
}
````

#### `frontends/parking/src/features/parking/components/UsageList/UsageList.scss` — nouveau

````scss
@use '../../../../styles/tokens' as *;

.usage-row {
  display: grid;
  grid-template-columns: 60px 1fr 150px;
  gap: $space-3;
  align-items: center;

  &__value {
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
}
````

#### `frontends/parking/src/features/parking/components/UsageList/UsageList.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { USAGE } from '../fixtures'
import { UsageList } from './UsageList'

const meta = {
  title: 'Parking/UsageList',
  component: UsageList,
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
  args: { usage: USAGE },
} satisfies Meta<typeof UsageList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = { args: { usage: [] } }
````

#### `frontends/parking/src/features/parking/components/UsageList/UsageList.tsx` — nouveau

````tsx
import { ProgressBar, Stack } from '@/components/ui'
import type { UsageDto } from '@/mocks/api'
import './UsageList.scss'

export interface UsageListProps {
  /** Utilisation de chaque place sur le mois. */
  usage: UsageDto[]
}

/** Taux d'utilisation des places sur un mois : numéro, barre, pourcentage et jours occupés / jours ouvrés. */
export function UsageList({ usage }: UsageListProps) {
  return (
    <Stack gap="small">
      {usage.map((u) => (
        <div key={u.spotId} className="usage-row">
          <strong>{u.number}</strong>
          <ProgressBar value={u.rate} max={100} label={`Utilisation de ${u.number}`} />
          <span className="usage-row__value">
            {u.rate} % ({u.usedDays}/{u.workingDays} j)
          </span>
        </div>
      ))}
    </Stack>
  )
}
````

#### `frontends/parking/src/features/parking/components/fixtures.ts` — nouveau

````ts
// Données fixes pour les stories des composants métier (dates figées : le rendu ne dépend pas du jour).
import type { SpotDayDto, SpotDto, UsageDto, UserSummary } from '@/mocks/api'

const spot = (number: string, level: string, rest: Partial<SpotDayDto>): SpotDayDto => ({
  spotId: `s-${number}`, number, level, state: 'FREE', holderId: null, holderName: null, occupantId: null, occupantName: null, mine: false, ...rest,
})

export const DAY_SPOTS: SpotDayDto[] = [
  spot('A-01', 'Sous-sol -1', { state: 'BOOKED', holderId: 'u-hugo', holderName: 'Hugo Titulaire', occupantId: 'u-alice', occupantName: 'Alice Martin' }),
  spot('A-02', 'Sous-sol -1', { state: 'HOLDER', holderId: 'u-ines', holderName: 'Inès Titulaire', occupantId: 'u-ines', occupantName: 'Inès Titulaire' }),
  spot('A-03', 'Sous-sol -1', { state: 'RELEASED', holderId: 'u-admin', holderName: 'Admin Démo' }),
  spot('B-01', 'Sous-sol -2', { state: 'FREE' }),
]

/** Même jour, vu par Alice qui a réservé A-01. */
export const DAY_SPOTS_MINE: SpotDayDto[] = DAY_SPOTS.map((s) => (s.number === 'A-01' ? { ...s, mine: true } : s))

export const WEEK = ['2026-12-12', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']

export const PEOPLE: UserSummary[] = [
  { id: 'u-admin', displayName: 'Admin Démo' },
  { id: 'u-alice', displayName: 'Alice Martin' },
  { id: 'u-hugo', displayName: 'Hugo Titulaire' },
  { id: 'u-ines', displayName: 'Inès Titulaire' },
]

export const SPOTS: SpotDto[] = [
  { id: 's-a1', number: 'A-01', level: 'Sous-sol -1', holderId: 'u-hugo', holderName: 'Hugo Titulaire' },
  { id: 's-a2', number: 'A-02', level: 'Sous-sol -1', holderId: 'u-ines', holderName: 'Inès Titulaire' },
  { id: 's-b1', number: 'B-01', level: 'Sous-sol -2', holderId: null, holderName: null },
]

export const USAGE: UsageDto[] = [
  { spotId: 's-a1', number: 'A-01', usedDays: 22, workingDays: 23, rate: 96 },
  { spotId: 's-a2', number: 'A-02', usedDays: 12, workingDays: 23, rate: 52 },
  { spotId: 's-b1', number: 'B-01', usedDays: 0, workingDays: 23, rate: 0 },
]
````

#### `frontends/parking/src/features/parking/components/index.ts` — nouveau

````ts
// Composants métier du parking : ils reçoivent les données (DTO) et remontent les actions, sans appel réseau.
export { DayTabs, type DayTabsProps } from './DayTabs/DayTabs'
export { ParkingMap, type ParkingMapProps } from './ParkingMap/ParkingMap'
export { SpotCard, type SpotCardProps } from './ParkingMap/SpotCard'
export { ReleaseCalendar, type ReleaseCalendarProps } from './ReleaseCalendar/ReleaseCalendar'
export { SpotForm, type SpotFormProps } from './SpotForm/SpotForm'
export { SpotHolderTable, type SpotHolderTableProps } from './SpotHolderTable/SpotHolderTable'
export { UsageList, type UsageListProps } from './UsageList/UsageList'
````

#### `frontends/parking/src/pages/DayPage.tsx` — remplace entièrement

````tsx
import { useEffect, useState } from 'react'
import { Page, PageHeader } from '@/components/layout'
import { Alert, Button, EmptyState, Loader } from '@/components/ui'
import { DayTabs, ParkingMap } from '@/features/parking/components'
import { nextWorkingDays } from '@/lib/dates'
import { mockApi, type ApiError, type DayDto } from '@/mocks/api'

export default function DayPage() {
  const days = [new Date().toISOString().slice(0, 10), ...nextWorkingDays(7)].filter((d, i, all) => all.indexOf(d) === i)
  const [date, setDate] = useState(days[1] ?? days[0])
  const [view, setView] = useState<DayDto | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    setView(null)
    mockApi.day(date).then(setView).catch((e: ApiError) => setError(e.message))
  }, [date, reload])

  async function run(action: () => Promise<unknown>, done: string) {
    setError(null)
    setMessage(null)
    try {
      await action()
      setMessage(done)
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  const mine = view?.spots.find((s) => s.mine && s.state === 'BOOKED')

  return (
    <Page>
      <PageHeader title="Places du jour" subtitle={view ? `${view.freeSpots} place(s) libre(s)` : '…'} />
      <DayTabs days={days} value={date} onChange={setDate} />
      {message && <Alert tone="success">{message}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      {!view ? <Loader /> : !view.workingDay ? <EmptyState>Jour non ouvré.</EmptyState> : (
        <>
          {mine && (
            <Alert tone="info" action={<Button variant="ghost" size="small" onClick={() => run(() => mockApi.cancel(date), 'Réservation annulée.')}>Annuler</Button>}>
              Vous avez la place {mine.number} ce jour-là.
            </Alert>
          )}
          <ParkingMap spots={view.spots} onBook={mine ? undefined : (s) => run(() => mockApi.book(date, s.spotId), `Place ${s.number} réservée.`)} />
        </>
      )}
    </Page>
  )
}
````

#### `frontends/parking/src/pages/MySpotPage.tsx` — modification (diff)

````diff
@@ -1,6 +1,7 @@
 import { useEffect, useState } from 'react'
 import { Page, Section } from '@/components/layout'
 import { Alert, Button, Card, List, Loader, Row, Stack, Text } from '@/components/ui'
+import { ReleaseCalendar } from '@/features/parking/components'
 import { formatDayLong, nextWorkingDays } from '@/lib/dates'
 import { mockApi, type ApiError, type MeDto } from '@/mocks/api'
 
@@ -37,27 +38,14 @@ export default function MySpotPage() {
         <Card>
           <Stack>
             <p>Vous êtes titulaire de la place <strong>{me.spot.number}</strong> ({me.spot.level}). Libérez-la les jours où vous êtes absent.</p>
-            <div className="release-grid">
-              {upcoming.map((d) => {
-                const isReleased = me.releases.includes(d)
-                const taken = me.releasesTaken.includes(d)
-                return (
-                  <label key={d} className={`release-day${isReleased ? ' release-day--released' : ''}${taken ? ' release-day--taken' : ''}`}>
-                    {isReleased ? (
-                      <>
-                        <span>{formatDayLong(d)}</span>
-                        {taken ? <Text size="small">réservée par un collègue</Text> : <Button variant="ghost" size="small" onClick={() => run(() => mockApi.takeBack(d))}>Reprendre</Button>}
-                      </>
-                    ) : (
-                      <>
-                        <input type="checkbox" checked={selected.includes(d)} onChange={(e) => setSelected(e.target.checked ? [...selected, d] : selected.filter((x) => x !== d))} />
-                        <span>{formatDayLong(d)}</span>
-                      </>
-                    )}
-                  </label>
-                )
-              })}
-            </div>
+            <ReleaseCalendar
+              days={upcoming}
+              released={me.releases}
+              taken={me.releasesTaken}
+              selected={selected}
+              onSelectedChange={setSelected}
+              onTakeBack={(d) => run(() => mockApi.takeBack(d))}
+            />
             <Button variant="primary" disabled={selected.length === 0} onClick={() => run(() => mockApi.release(selected))}>Libérer {selected.length} jour(s)</Button>
           </Stack>
         </Card>
````

#### `frontends/parking/src/pages/ParkingAdminPage.tsx` — remplace entièrement

````tsx
import { useEffect, useState } from 'react'
import { Page } from '@/components/layout'
import { Alert, Card, Grid, Row, Stack } from '@/components/ui'
import { SpotForm, SpotHolderTable, UsageList } from '@/features/parking/components'
import { mockApi, type ApiError, type SpotDto, type UsageDto, type UserSummary } from '@/mocks/api'

export default function ParkingAdminPage() {
  const [spots, setSpots] = useState<SpotDto[]>([])
  const [usage, setUsage] = useState<UsageDto[]>([])
  const [people, setPeople] = useState<UserSummary[]>([])
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7))
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    mockApi.listSpots().then(setSpots).catch((e: ApiError) => setError(e.message))
    mockApi.candidates().then(setPeople).catch(() => setPeople([]))
  }, [reload])

  useEffect(() => {
    mockApi.usage(month).then(setUsage).catch((e: ApiError) => setError(e.message))
  }, [month, reload])

  async function run(action: () => Promise<unknown>) {
    setError(null)
    try {
      await action()
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  return (
    <Page>
      <h1>Administration du parking</h1>
      {error && <Alert tone="error">{error}</Alert>}
      <Grid>
        <Card>
          <h2>Places et titulaires</h2>
          <SpotHolderTable spots={spots} people={people} onHolderChange={(s, holderId) => run(() => mockApi.setHolder(s.id, holderId))} />
          <SpotForm onSubmit={(number, level) => run(() => mockApi.createSpot(number, level))} />
        </Card>
        <Card>
          <Stack gap="small">
            <Row justify="between">
              <h2>Utilisation</h2>
              <input type="month" aria-label="Mois" value={month} onChange={(e) => setMonth(e.target.value)} />
            </Row>
            <UsageList usage={usage} />
          </Stack>
        </Card>
      </Grid>
    </Page>
  )
}
````

#### `frontends/parking/src/styles/main.scss` — remplace entièrement

````scss
// ==========================================================================
// Parking d'entreprise — styles globaux.
// Les variables (couleurs, espacements…) sont dans _tokens.scss.
// Ordre : reset, mise en page, éléments communs, puis une section par page.
// ==========================================================================

@use 'sass:color';
@use 'tokens' as *;

// ---------- Reset ----------

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
}

body {
  font-family: $font;
  font-size: 15px;
  line-height: 1.5;
  color: $text;
  background: $bg;
  -webkit-font-smoothing: antialiased;
}

h1,
h2,
h3,
h4,
p {
  margin: 0;
}

h1 {
  font-size: 1.6rem;
  line-height: 1.25;
}

h2 {
  font-size: 1.2rem;
}

h3 {
  font-size: 1.05rem;
}

a {
  color: $accent;
}

button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
}

code {
  font-family: $mono;
  font-size: 0.9em;
  background: $bg;
  padding: 0 $space-1;
  border-radius: 4px;
}

ul {
  margin: 0;
  padding-left: 1.2rem;
}

// ---------- Page : Connexion ----------

.login {
  &__demo {
    border-top: 1px solid $border;
    padding-top: $space-4;

    h2 {
      font-size: 0.95rem;
      margin-bottom: $space-2;
    }

    .table {
      margin-bottom: $space-2;
    }
  }
}
````


**Vérifier** : build, lint:styles, build-storybook (73 stories), e2e (13 passed), comparaison visuelle (5 passed). Ouvre aussi les stories *Parking/…* dans Storybook : chaque état d'une place doit être lisible.

Vérifie la règle « pas de CSS dans les pages » : `grep -rn "className\|style=" src/pages` ne doit plus trouver que le bloc `login__demo`.

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
feat(parking): composants métier DayTabs, ParkingMap, ReleaseCalendar, SpotHolderTable, SpotForm, UsageList

Composants spécialisés (features/parking/components), construits sur la
bibliothèque générique ; ils reçoivent les données et remontent les
actions, sans appel réseau :
- DayTabs : onglets de choix du jour (role="tablist")
- ParkingMap / SpotCard : plan du parking, une case par place, couleur
  selon l'état (libre, occupée, la mienne) ; « Réserver » seulement si
  onBook est fourni
- ReleaseCalendar : jours à libérer (cases à cocher), jours libérés à
  reprendre, jours déjà réservés par un collègue. Un jour libéré n'est
  plus un <label> : cliquer sur sa date ne déclenche plus « Reprendre »
- SpotHolderTable : places et titulaires (spécialisation de Table + Select)
- SpotForm : ajout d'une place (vrai <form>, Entrée valide) ; la saisie
  est vidée sauf si l'envoi renvoie false
- UsageList : taux d'utilisation (ProgressBar + valeurs alignées)

Stories sur des données fixes (fixtures.ts). Les pages ne portent plus
aucune classe CSS, hors bloc des comptes de démonstration du bouchon,
retiré au branchement de l'API. main.scss ne contient plus que le reset
et ce bloc.

Rendu vérifié identique (0 pixel d'écart) et tests E2E au vert.
EOF
git push
```

---

## Étape 11 — Brancher le backend

**Objectif** : remplacer les bouchons par de vrais appels HTTP, ajouter les états de chargement, d'erreur et de réessai, et adapter les tests E2E au vrai backend.

**Pourquoi maintenant ?** L'interface est stabilisée et vérifiée. Brancher l'API change les données affichées, donc la preuve « même rendu » n'est plus possible après cette étape (et l'outil de [A.5](#a5-loutil-de-comparaison-visuelle-hors-dépôt) ne sert plus).

**Ce qui est créé :**

- `lib/api/client.ts` : `fetch` JSON, jeton `Bearer`, et toutes les erreurs ramenées au format `ErrorResponse` du backend, y compris réseau coupé (`status: 0`, `NETWORK_ERROR`) et réponses non JSON ; `lib/api/errors.ts`, `lib/api/types.ts`, `lib/api/tokens.ts` (jeton d'accès en mémoire) ;
- `features/auth/api.ts`, `features/parking/api.ts` : un module par fonctionnalité, avec les DTO typés recopiés de Swagger ;
- `lib/hooks/useAsync.ts` : chargement au montage et à chaque changement de dépendances, avec `{ data, error, loading, reload }` ; les réponses périmées sont ignorées ;
- `lib/hooks/useAction.ts` : action utilisateur avec `{ run, pending, error, success }` ; `pending` désactive les boutons ;
- `ErrorAlert` : spécialisation d'`Alert` (détail par champ, bouton « Réessayer ») ;
- le **proxy `/api`** : `vite.config.ts` (dev et preview) et `nginx.conf` (Docker) relaient `/api` vers le backend en retirant l'en-tête `Origin` ; Spring ne fait alors aucun contrôle CORS ([A.4](#a4-lancer-le-backend), point 1). `docker-compose.yml` ajoute `host.docker.internal`, pour que le conteneur nginx joigne le backend lancé sur la machine.

**Améliorations UX** : en changeant de jour, on n'affiche plus le plan du jour précédent pendant le chargement (`day.data?.day === date`) ; boutons désactivés pendant un envoi ; messages de succès ; états vides ; la liste des titulaires possibles n'avale plus son erreur ; la saisie d'une nouvelle place est conservée si l'ajout échoue ; « aujourd'hui » et le mois courant sont calculés en heure locale (`toISOString()` donnait la date UTC, fausse juste après minuit).

**Ce qui disparaît** : `src/mocks/`, et les comptes de démonstration de la page de connexion (ils n'existent pas côté backend, et afficher des mots de passe est une mauvaise pratique).

**Les tests E2E de l'étape 2 cassent** sans bouchon (plus de bouton « Utiliser », données qui persistent d'un lancement à l'autre). On les adapte **dans le même commit**, pour qu'aucun commit ne laisse la suite au rouge :

- `e2e/seed.setup.ts` : projet Playwright `setup`, exécuté avant les tests ; il recrée **par l'API** le jeu de données du bouchon, de façon **idempotente** (201 ou 409 acceptés, titulaires remis à zéro puis réattribués, réservations d'Alice annulées puis recréée). Les mots de passe changent (8 caractères minimum côté backend) ;
- `e2e/helpers.ts` : `loginAs` remplit le formulaire ; comptes dans `ACCOUNTS` ; admin surchargeable par `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD` ;
- `admin.spec.ts` : numéro de place unique (`E` + 4 caractères, pour tenir dans la colonne de 60 px de l'utilisation) ; « une barre par place » au lieu de « 5 barres » ;
- `playwright.config.ts` : exécution **en série** (la base est partagée), fuseau `Europe/Paris`.

#### `frontends/parking/docker-compose.yml` — remplace entièrement

````yaml
services:
  front-parking:
    build: .
    ports:
      - "5127:80"
    # permet à nginx de joindre le backend lancé sur la machine hôte (cd backend && docker compose up)
    extra_hosts:
      - "host.docker.internal:host-gateway"
````

#### `frontends/parking/e2e/admin.spec.ts` — remplace entièrement

````ts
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
````

#### `frontends/parking/e2e/helpers.ts` — remplace entièrement

````ts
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
````

#### `frontends/parking/e2e/seed.setup.ts` — nouveau

````ts
import { expect, test as setup, type APIRequestContext } from '@playwright/test'
import { ACCOUNTS, type DemoAccount } from './helpers'

// Jeu de données des tests, celui de l'ancien bouchon : A-01 (Hugo) libérée les 2 prochains jours ouvrés
// et réservée par Alice le premier, A-02 (Inès) libérée le 3e, A-03 à l'admin, B-01 et B-02 sans titulaire.
// Le backend garde ses données d'un lancement à l'autre : chaque étape est idempotente.

const SPOTS = [
  { number: 'A-01', level: 'Sous-sol -1', holder: 'hugo' },
  { number: 'A-02', level: 'Sous-sol -1', holder: 'ines' },
  { number: 'A-03', level: 'Sous-sol -1', holder: 'admin' },
  { number: 'B-01', level: 'Sous-sol -2', holder: null },
  { number: 'B-02', level: 'Sous-sol -2', holder: null },
] as const

/** Les n prochains jours ouvrés (AAAA-MM-JJ), en heure de Paris comme le backend. */
function nextWorkingDays(n: number): string[] {
  const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }))
  const out: string[] = []
  while (out.length < n) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
  }
  return out
}

/** Se connecte via l'API et renvoie l'en-tête d'authentification + l'id de l'utilisateur. */
async function session(request: APIRequestContext, account: DemoAccount) {
  const { email, password } = ACCOUNTS[account]
  const res = await request.post('/api/auth/login', { data: { email, password } })
  expect(res.ok(), `connexion de ${email} : ${await res.text()}`).toBeTruthy()
  const body = await res.json()
  return { headers: { Authorization: `Bearer ${body.accessToken}` }, id: body.user.id as string }
}

setup('jeu de données de test', async ({ request }) => {
  const admin = await session(request, 'admin')
  const ids: Partial<Record<DemoAccount, string>> = { admin: admin.id }

  // comptes (201 créé, 409 déjà existant)
  for (const key of ['hugo', 'ines', 'alice', 'bob'] as const) {
    const { email, password, displayName } = ACCOUNTS[key]
    const created = await request.post('/api/users', { headers: admin.headers, data: { email, password, displayName, role: 'USER' } })
    expect([201, 409], await created.text()).toContain(created.status())
    const found = await request.get('/api/users', { headers: admin.headers, params: { search: email } })
    ids[key] = (await found.json()).content[0].id
  }

  // places et titulaires (on retire d'abord les titulaires : une personne n'a qu'une place)
  for (const s of SPOTS) {
    const res = await request.post('/api/parking/spots', { headers: admin.headers, data: { number: s.number, level: s.level } })
    expect([201, 409], await res.text()).toContain(res.status())
  }
  const spots: { id: string; number: string }[] = await (await request.get('/api/parking/spots', { headers: admin.headers })).json()
  const spotId = (number: string) => spots.find((s) => s.number === number)!.id
  for (const s of SPOTS) await request.put(`/api/parking/spots/${spotId(s.number)}/holder`, { headers: admin.headers, data: { holderId: null } })
  for (const s of SPOTS.filter((x) => x.holder)) {
    const res = await request.put(`/api/parking/spots/${spotId(s.number)}/holder`, { headers: admin.headers, data: { holderId: ids[s.holder!] } })
    expect(res.ok(), await res.text()).toBeTruthy()
  }

  // libérations (retirer le titulaire a effacé les anciennes) puis réservation d'Alice
  const [d1, d2, d3] = nextWorkingDays(3)
  const hugo = await session(request, 'hugo')
  expect((await request.post('/api/parking/me/releases', { headers: hugo.headers, data: { dates: [d1, d2] } })).ok()).toBeTruthy()
  const ines = await session(request, 'ines')
  expect((await request.post('/api/parking/me/releases', { headers: ines.headers, data: { dates: [d3] } })).ok()).toBeTruthy()
  const alice = await session(request, 'alice')
  for (const d of [d1, d2, d3]) await request.delete(`/api/parking/days/${d}/bookings/me`, { headers: alice.headers })
  const booked = await request.post(`/api/parking/days/${d1}/bookings`, { headers: alice.headers, data: { spotId: spotId('A-01') } })
  expect(booked.ok(), await booked.text()).toBeTruthy()
})
````

#### `frontends/parking/nginx.conf` — remplace entièrement

````nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # API : relayée vers le backend, le navigateur reste sur la même origine (pas de CORS).
    # host.docker.internal = la machine hôte, où le backend publie le port 8080 (voir docker-compose.yml).
    location /api/ {
        proxy_pass http://host.docker.internal:8080;
        # une valeur vide retire l'en-tête : Spring ne fait alors pas de contrôle CORS
        proxy_set_header Origin "";
        proxy_read_timeout 90s;
    }

    # fallback SPA : toutes les routes React renvoient index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets/ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}
````

#### `frontends/parking/playwright.config.ts` — remplace entièrement

````ts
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
````

#### `frontends/parking/src/components/ui/ErrorAlert/ErrorAlert.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ErrorAlert } from './ErrorAlert'

const meta = {
  title: 'UI/ErrorAlert',
  component: ErrorAlert,
  args: { error: { message: 'Vous avez déjà une place ce jour-là' } },
} satisfies Meta<typeof ErrorAlert>

export default meta
type Story = StoryObj<typeof meta>

export const Message: Story = {}

/** 400 VALIDATION_ERROR : le détail par champ remplace le message générique. */
export const ValidationFields: Story = {
  args: { error: { message: 'Données invalides', fields: { number: 'doit respecter le format "[A-Za-z0-9-]{1,10}"', level: 'ne doit pas être vide' } } },
}

/** Échec d'un chargement : bouton « Réessayer ». */
export const WithRetry: Story = {
  args: { error: { message: 'Serveur injoignable : vérifiez votre connexion puis réessayez.' }, onRetry: fn() },
}

export const Nothing: Story = { args: { error: null } }
````

#### `frontends/parking/src/components/ui/ErrorAlert/ErrorAlert.tsx` — nouveau

````tsx
import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'

export interface ErrorAlertProps {
  /** Erreur au format de l'API ; rien n'est affiché si elle est absente. */
  error: { message: string; fields?: Record<string, string> } | null | undefined
  /** Si fourni, affiche un bouton « Réessayer ». */
  onRetry?: () => void
}

/**
 * Spécialisation d'Alert pour les erreurs de l'API : affiche le détail par champ (400 de validation)
 * plutôt que le message générique, et propose de réessayer quand c'est utile (chargement).
 */
export function ErrorAlert({ error, onRetry }: ErrorAlertProps) {
  if (!error) return null
  const text = error.fields ? Object.values(error.fields).join(' · ') : error.message
  return (
    <Alert tone="error" action={onRetry && <Button size="small" onClick={onRetry}>Réessayer</Button>}>
      {text}
    </Alert>
  )
}
````

#### `frontends/parking/src/components/ui/index.ts` — remplace entièrement

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (parking, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { EmptyState, type EmptyStateProps } from './EmptyState/EmptyState'
export { Loader, type LoaderProps } from './Loader/Loader'
export { Text, type TextProps } from './Text/Text'
export { Field, type FieldProps } from './Field/Field'
export { Select, type SelectOption, type SelectProps } from './Select/Select'
export { Card, type CardProps } from './Card/Card'
export { Grid, type GridProps } from './Grid/Grid'
export { Row, type RowProps } from './Row/Row'
export { Stack, type StackProps } from './Stack/Stack'
export { List, type ListProps } from './List/List'
export { ProgressBar, type ProgressBarProps } from './ProgressBar/ProgressBar'
export { Table, type TableColumn, type TableProps } from './Table/Table'
export { ErrorAlert, type ErrorAlertProps } from './ErrorAlert/ErrorAlert'
````

#### `frontends/parking/src/features/auth/AuthProvider.tsx` — remplace entièrement

````tsx
import { createContext, useContext, useState, type ReactNode } from 'react'
import { setAccessToken } from '@/lib/api/tokens'
import type { UserDto } from '@/lib/api/types'
import { authApi } from './api'

interface AuthContextValue {
  /** Utilisateur connecté, null sinon. */
  user: UserDto | null
  /** Connexion ; lève une ApiError (401 BAD_CREDENTIALS, 403 ACCOUNT_DISABLED…). */
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  login: async () => undefined,
  logout: () => undefined,
})

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}

export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée, pas de user connecté')
  return user
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)
  const value: AuthContextValue = {
    user,
    login: async (email, password) => {
      const res = await authApi.login(email, password)
      setAccessToken(res.accessToken)
      setUser(res.user)
    },
    logout: () => {
      setAccessToken(null)
      setUser(null)
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
````

#### `frontends/parking/src/features/auth/api.ts` — nouveau

````ts
// Endpoints /api/auth (tag « Auth » dans Swagger).
import { http } from '@/lib/api/client'
import type { TokenResponse, UserDto } from '@/lib/api/types'

export const authApi = {
  /** POST /api/auth/login — 401 BAD_CREDENTIALS, 403 ACCOUNT_DISABLED. */
  login: (email: string, password: string) => http.post<TokenResponse>('/api/auth/login', { email, password }),
  /** GET /api/auth/me */
  me: () => http.get<UserDto>('/api/auth/me'),
}
````

#### `frontends/parking/src/features/parking/api.ts` — nouveau

````ts
// Endpoints /api/parking (tag « Parking » dans Swagger) et leurs DTO.
import { http } from '@/lib/api/client'
import type { UserSummary } from '@/lib/api/types'

/** HOLDER = titulaire présent · RELEASED = libérée et libre · FREE = sans titulaire et libre · BOOKED = réservée. */
export type SpotState = 'HOLDER' | 'RELEASED' | 'FREE' | 'BOOKED'

export interface SpotDayDto {
  spotId: string
  number: string
  level: string
  state: SpotState
  holderId: string | null
  holderName: string | null
  occupantId: string | null
  occupantName: string | null
  /** Vrai si l'occupant est l'utilisateur connecté. */
  mine: boolean
}

export interface DayDto {
  /** AAAA-MM-JJ */
  day: string
  workingDay: boolean
  freeSpots: number
  spots: SpotDayDto[]
}

export interface SpotDto {
  id: string
  number: string
  level: string
  holderId: string | null
  holderName: string | null
}

export interface MyBookingDto {
  id: string
  day: string
  spotNumber: string
  level: string
}

export interface MeDto {
  /** Ma place si je suis titulaire. */
  spot: SpotDto | null
  /** Mes jours libérés à venir. */
  releases: string[]
  /** Ceux qu'un collègue a déjà réservés. */
  releasesTaken: string[]
  bookings: MyBookingDto[]
}

export interface UsageDto {
  spotId: string
  number: string
  usedDays: number
  workingDays: number
  /** Pourcentage arrondi (0 à 100). */
  rate: number
}

const enc = encodeURIComponent

export const parkingApi = {
  /** Situation de chaque place pour un jour. */
  day: (date: string) => http.get<DayDto>(`/api/parking/days/${enc(date)}`),
  /** Ma place, mes libérations et réservations à venir. */
  me: () => http.get<MeDto>('/api/parking/me'),
  /** Titulaire : libère sa place des jours ouvrés à venir (400 par jour invalide, 403 si pas titulaire). */
  release: (dates: string[]) => http.post<MeDto>('/api/parking/me/releases', { dates }),
  /** Titulaire : reprend sa place (409 SPOT_ALREADY_TAKEN si un collègue l'a réservée). */
  takeBack: (date: string) => http.delete(`/api/parking/me/releases/${enc(date)}`),
  /** 409 SPOT_ALREADY_TAKEN, ALREADY_BOOKED_TODAY, BOOKING_TOO_EARLY ou HOLDER_HAS_SPOT. */
  book: (date: string, spotId: string) => http.post<MyBookingDto>(`/api/parking/days/${enc(date)}/bookings`, { spotId }),
  cancel: (date: string) => http.delete(`/api/parking/days/${enc(date)}/bookings/me`),
  /** ADMIN */
  spots: () => http.get<SpotDto[]>('/api/parking/spots'),
  /** ADMIN — 409 SPOT_EXISTS. */
  createSpot: (number: string, level: string) => http.post<SpotDto>('/api/parking/spots', { number, level }),
  /** ADMIN — `null` retire le titulaire ; 409 HOLDER_ALREADY_HAS_SPOT. */
  setHolder: (spotId: string, holderId: string | null) => http.put<SpotDto>(`/api/parking/spots/${enc(spotId)}/holder`, { holderId }),
  /** ADMIN — `month` au format AAAA-MM. */
  usage: (month: string) => http.get<UsageDto[]>('/api/parking/admin/usage', { month }),
  /** Utilisateurs actifs, titulaires possibles. */
  candidates: () => http.get<UserSummary[]>('/api/parking/candidates'),
}
````

#### `frontends/parking/src/features/parking/components/ParkingMap/ParkingMap.tsx` — remplace entièrement

````tsx
import type { SpotDayDto } from '@/features/parking/api'
import { SpotCard } from './SpotCard'
import './ParkingMap.scss'

export interface ParkingMapProps {
  /** Situation de chaque place pour le jour affiché. */
  spots: SpotDayDto[]
  /** Si fourni, les places libres proposent « Réserver » ; à omettre si l'utilisateur a déjà une place ce jour-là. */
  onBook?: (spot: SpotDayDto) => void
  /** Désactive les boutons « Réserver » (envoi en cours). */
  disabled?: boolean
}

/** Plan du parking pour un jour : une case par place, autant de colonnes que la largeur le permet. */
export function ParkingMap({ spots, onBook, disabled = false }: ParkingMapProps) {
  return (
    <ul className="parking-map">
      {spots.map((s) => (
        <SpotCard key={s.spotId} spot={s} disabled={disabled} onBook={onBook && (() => onBook(s))} />
      ))}
    </ul>
  )
}
````

#### `frontends/parking/src/features/parking/components/ParkingMap/SpotCard.tsx` — remplace entièrement

````tsx
import { Button, Text } from '@/components/ui'
import { cx } from '@/lib/cx'
import type { SpotDayDto, SpotState } from '@/features/parking/api'
import './SpotCard.scss'

const LABELS: Record<SpotState, string> = { HOLDER: 'Titulaire présent', RELEASED: 'Libérée', FREE: 'Libre', BOOKED: 'Réservée' }

export interface SpotCardProps {
  /** Situation de la place pour le jour affiché. */
  spot: SpotDayDto
  /** Si fourni et la place est libre (FREE ou RELEASED), affiche le bouton « Réserver ». */
  onBook?: () => void
  /** Désactive « Réserver » (envoi en cours). */
  disabled?: boolean
}

/**
 * Case d'une place sur le plan : numéro, niveau, état, occupant.
 * Couleur selon l'état : vert si libre, gris si occupée, bleu si c'est la place de l'utilisateur.
 * Élément de liste : à placer dans un ParkingMap.
 */
export function SpotCard({ spot, onBook, disabled = false }: SpotCardProps) {
  const free = spot.state === 'FREE' || spot.state === 'RELEASED'
  return (
    <li className={cx('spot', `spot--${spot.state.toLowerCase()}`, spot.mine && 'spot--mine')}>
      <span className="spot__number">{spot.number}</span>
      <Text size="small">{spot.level}</Text>
      <Text size="small">{LABELS[spot.state]}</Text>
      {spot.occupantName && <Text size="small" strong>{spot.occupantName}</Text>}
      {free && onBook && (
        <Button variant="primary" size="small" disabled={disabled} onClick={onBook}>
          Réserver
        </Button>
      )}
    </li>
  )
}
````

#### `frontends/parking/src/features/parking/components/SpotHolderTable/SpotHolderTable.tsx` — modification (diff)

````diff
@@ -1,5 +1,6 @@
 import { Select, Table, Text } from '@/components/ui'
-import type { SpotDto, UserSummary } from '@/mocks/api'
+import type { UserSummary } from '@/lib/api/types'
+import type { SpotDto } from '@/features/parking/api'
 
 export interface SpotHolderTableProps {
   spots: SpotDto[]
````

#### `frontends/parking/src/features/parking/components/UsageList/UsageList.tsx` — remplace entièrement

````tsx
import { ProgressBar, Stack } from '@/components/ui'
import type { UsageDto } from '@/features/parking/api'
import './UsageList.scss'

export interface UsageListProps {
  /** Utilisation de chaque place sur le mois. */
  usage: UsageDto[]
}

/** Taux d'utilisation des places sur un mois : numéro, barre, pourcentage et jours occupés / jours ouvrés. */
export function UsageList({ usage }: UsageListProps) {
  return (
    <Stack gap="small">
      {usage.map((u) => (
        <div key={u.spotId} className="usage-row">
          <strong>{u.number}</strong>
          <ProgressBar value={u.rate} max={100} label={`Utilisation de ${u.number}`} />
          <span className="usage-row__value">
            {u.rate} % ({u.usedDays}/{u.workingDays} j)
          </span>
        </div>
      ))}
    </Stack>
  )
}
````

#### `frontends/parking/src/features/parking/components/fixtures.ts` — remplace entièrement

````ts
// Données fixes pour les stories des composants métier (dates figées : le rendu ne dépend pas du jour).
import type { UserSummary } from '@/lib/api/types'
import type { SpotDayDto, SpotDto, UsageDto } from '@/features/parking/api'

const spot = (number: string, level: string, rest: Partial<SpotDayDto>): SpotDayDto => ({
  spotId: `s-${number}`, number, level, state: 'FREE', holderId: null, holderName: null, occupantId: null, occupantName: null, mine: false, ...rest,
})

export const DAY_SPOTS: SpotDayDto[] = [
  spot('A-01', 'Sous-sol -1', { state: 'BOOKED', holderId: 'u-hugo', holderName: 'Hugo Titulaire', occupantId: 'u-alice', occupantName: 'Alice Martin' }),
  spot('A-02', 'Sous-sol -1', { state: 'HOLDER', holderId: 'u-ines', holderName: 'Inès Titulaire', occupantId: 'u-ines', occupantName: 'Inès Titulaire' }),
  spot('A-03', 'Sous-sol -1', { state: 'RELEASED', holderId: 'u-admin', holderName: 'Admin Démo' }),
  spot('B-01', 'Sous-sol -2', { state: 'FREE' }),
]

/** Même jour, vu par Alice qui a réservé A-01. */
export const DAY_SPOTS_MINE: SpotDayDto[] = DAY_SPOTS.map((s) => (s.number === 'A-01' ? { ...s, mine: true } : s))

export const WEEK = ['2026-12-12', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']

export const PEOPLE: UserSummary[] = [
  { id: 'u-admin', displayName: 'Admin Démo' },
  { id: 'u-alice', displayName: 'Alice Martin' },
  { id: 'u-hugo', displayName: 'Hugo Titulaire' },
  { id: 'u-ines', displayName: 'Inès Titulaire' },
]

export const SPOTS: SpotDto[] = [
  { id: 's-a1', number: 'A-01', level: 'Sous-sol -1', holderId: 'u-hugo', holderName: 'Hugo Titulaire' },
  { id: 's-a2', number: 'A-02', level: 'Sous-sol -1', holderId: 'u-ines', holderName: 'Inès Titulaire' },
  { id: 's-b1', number: 'B-01', level: 'Sous-sol -2', holderId: null, holderName: null },
]

export const USAGE: UsageDto[] = [
  { spotId: 's-a1', number: 'A-01', usedDays: 22, workingDays: 23, rate: 96 },
  { spotId: 's-a2', number: 'A-02', usedDays: 12, workingDays: 23, rate: 52 },
  { spotId: 's-b1', number: 'B-01', usedDays: 0, workingDays: 23, rate: 0 },
]
````

#### `frontends/parking/src/lib/api/client.ts` — nouveau

````ts
// Client HTTP de l'application : JSON, jeton Bearer, erreurs au format ErrorResponse.
// Les URL sont relatives (/api/...) : en développement, Vite relaie /api vers le backend (vite.config.ts),
// en production nginx fait de même (nginx.conf). Le navigateur ne fait donc jamais de requête cross-origin.
import { errorFromResponse, networkError } from './errors'
import { getAccessToken } from './tokens'

type Query = Record<string, string | number | undefined>

function withQuery(path: string, query?: Query): string {
  const params = new URLSearchParams()
  Object.entries(query ?? {}).forEach(([k, v]) => v !== undefined && v !== '' && params.set(k, String(v)))
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

async function request<T>(method: string, path: string, body?: unknown, query?: Query): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(withQuery(path, query), { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    throw networkError(path)
  }
  if (!res.ok) throw await errorFromResponse(res, path)
  return (res.status === 204 ? undefined : await res.json()) as T
}

export const http = {
  get: <T>(path: string, query?: Query) => request<T>('GET', path, undefined, query),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: (path: string) => request<void>('DELETE', path),
}
````

#### `frontends/parking/src/lib/api/errors.ts` — nouveau

````ts
import type { ApiError } from './types'

function apiError(status: number, code: string, message: string, path: string): ApiError {
  return { timestamp: new Date().toISOString(), status, code, message, path }
}

/** Le serveur n'a pas pu être joint (réseau coupé, backend arrêté). */
export function networkError(path: string): ApiError {
  return apiError(0, 'NETWORK_ERROR', 'Serveur injoignable : vérifiez votre connexion puis réessayez.', path)
}

/** Convertit une réponse HTTP en échec au format ErrorResponse, même si le corps n'est pas du JSON (proxy, 502…). */
export async function errorFromResponse(res: Response, path: string): Promise<ApiError> {
  try {
    const body = await res.json()
    if (body && typeof body.code === 'string' && typeof body.message === 'string') return body as ApiError
  } catch {
    // corps vide ou non JSON : message générique ci-dessous
  }
  const message = res.status >= 500 ? 'Le serveur a rencontré un problème, réessayez dans un instant.' : `Erreur ${res.status}`
  return apiError(res.status, 'HTTP_ERROR', message, path)
}

/** Ramène n'importe quelle erreur levée (ApiError, Error, autre) au format ApiError. */
export function asApiError(e: unknown): ApiError {
  if (e && typeof e === 'object' && 'code' in e && 'message' in e) return e as ApiError
  return apiError(0, 'CLIENT_ERROR', e instanceof Error ? e.message : String(e), '')
}
````

#### `frontends/parking/src/lib/api/tokens.ts` — nouveau

````ts
// Jeton d'accès de la session : en mémoire uniquement, jamais écrit dans le navigateur.
let accessToken: string | null = null

export function getAccessToken(): string | null {
  return accessToken
}

export function setAccessToken(token: string | null): void {
  accessToken = token
}
````

#### `frontends/parking/src/lib/api/types.ts` — nouveau

````ts
// Types communs de l'API Spring Boot (voir Swagger : http://localhost:8080/swagger-ui.html).

export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
  createdAt: string
  updatedAt: string
}

/** Vue publique minimale d'un utilisateur (listes de choix). */
export interface UserSummary {
  id: string
  displayName: string
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  /** Durée de validité du jeton d'accès, en secondes. */
  expiresIn: number
  user: UserDto
}

/** Format d'erreur unique de l'API (schéma ErrorResponse). */
export interface ApiError {
  timestamp: string
  /** Code HTTP ; 0 si le serveur n'a pas pu être joint. */
  status: number
  /** Code stable à utiliser dans le code (le message peut changer). */
  code: string
  /** Message lisible, en français. */
  message: string
  path: string
  /** Erreurs de validation (400 VALIDATION_ERROR) : champ → message. */
  fields?: Record<string, string>
}
````

#### `frontends/parking/src/lib/dates.ts` — remplace entièrement

````ts
const pad = (x: number) => String(x).padStart(2, '0')

/** Date locale (fuseau du navigateur) au format AAAA-MM-JJ ; toISOString() donnerait la date UTC (fausse après minuit). */
function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Date du jour, AAAA-MM-JJ. */
export const today = () => toIsoDate(new Date())

/** Mois en cours, AAAA-MM. */
export const currentMonth = () => today().slice(0, 7)

export function nextWorkingDays(n: number, from = new Date()): string[] {
  const out: string[] = []
  const d = new Date(from)
  d.setHours(12, 0, 0, 0)
  while (out.length < n) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(toIsoDate(d))
  }
  return out
}

const parseDay = (isoDate: string) => new Date(`${isoDate}T12:00:00`)

export const formatDayShort = (isoDate: string) =>
  parseDay(isoDate).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })

export const formatDayLong = (isoDate: string) =>
  parseDay(isoDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
````

#### `frontends/parking/src/lib/hooks/useAction.ts` — nouveau

````ts
import { useState } from 'react'
import { asApiError } from '@/lib/api/errors'
import type { ApiError } from '@/lib/api/types'

/**
 * Exécute une action utilisateur (réservation, libération, création…) et expose son état :
 * `pending` pour désactiver les boutons (pas de double envoi), `error` et `success` pour le retour à l'utilisateur.
 */
export function useAction() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  /** Renvoie true si l'action a réussi. */
  async function run(action: () => Promise<unknown>, successMessage?: string): Promise<boolean> {
    setPending(true)
    setError(null)
    setSuccess(null)
    try {
      await action()
      setSuccess(successMessage ?? null)
      return true
    } catch (e) {
      setError(asApiError(e))
      return false
    } finally {
      setPending(false)
    }
  }

  return { run, pending, error, success }
}
````

#### `frontends/parking/src/lib/hooks/useAsync.ts` — nouveau

````ts
import { useCallback, useEffect, useState, type DependencyList } from 'react'
import { asApiError } from '@/lib/api/errors'
import type { ApiError } from '@/lib/api/types'

export interface AsyncState<T> {
  /** Dernière donnée reçue ; conservée pendant un rechargement. */
  data: T | undefined
  error: ApiError | null
  loading: boolean
  /** Relance le chargement (bouton « Réessayer », après une action…). */
  reload: () => void
}

/**
 * Charge une donnée à l'affichage et à chaque changement de `deps`.
 * `load` peut renvoyer null pour ne rien charger (saisie incomplète).
 * Une réponse arrivée après un changement de `deps` est ignorée (pas d'affichage d'une donnée périmée).
 */
export function useAsync<T>(load: () => Promise<T> | null, deps: DependencyList): AsyncState<T> {
  const [state, setState] = useState<Omit<AsyncState<T>, 'reload'>>({ data: undefined, error: null, loading: true })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const promise = load()
    if (!promise) {
      setState({ data: undefined, error: null, loading: false })
      return
    }
    let current = true
    setState((s) => ({ ...s, error: null, loading: true }))
    promise.then(
      (data) => current && setState({ data, error: null, loading: false }),
      (e: unknown) => current && setState((s) => ({ ...s, error: asApiError(e), loading: false })),
    )
    return () => {
      current = false
    }
    // `load` change à chaque rendu : on suit les dépendances fournies par l'appelant (+ version pour reload).
  }, [...deps, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { ...state, reload }
}
````

#### `frontends/parking/src/mocks/api.ts` — à supprimer

#### `frontends/parking/src/mocks/data.ts` — à supprimer

#### `frontends/parking/src/pages/DayPage.tsx` — remplace entièrement

````tsx
import { useState } from 'react'
import { Page, PageHeader } from '@/components/layout'
import { Alert, Button, EmptyState, ErrorAlert, Loader } from '@/components/ui'
import { parkingApi } from '@/features/parking/api'
import { DayTabs, ParkingMap } from '@/features/parking/components'
import { nextWorkingDays, today } from '@/lib/dates'
import { useAction } from '@/lib/hooks/useAction'
import { useAsync } from '@/lib/hooks/useAsync'

export default function DayPage() {
  const days = [today(), ...nextWorkingDays(7)]
  const [date, setDate] = useState(days[1])
  const day = useAsync(() => parkingApi.day(date), [date])
  const action = useAction()

  async function act(request: () => Promise<unknown>, done: string) {
    if (await action.run(request, done)) day.reload()
  }

  // la situation affichée est toujours celle du jour sélectionné (pas celle du jour précédent pendant le chargement)
  const view = day.data?.day === date ? day.data : undefined
  const mine = view?.spots.find((s) => s.mine && s.state === 'BOOKED')

  return (
    <Page>
      <PageHeader title="Places du jour" subtitle={view ? `${view.freeSpots} place(s) libre(s)` : '…'} />
      <DayTabs days={days} value={date} onChange={setDate} />
      {action.success && <Alert tone="success">{action.success}</Alert>}
      <ErrorAlert error={action.error} />
      <ErrorAlert error={day.error} onRetry={day.reload} />
      {!view ? (
        day.loading && <Loader />
      ) : !view.workingDay ? (
        <EmptyState>Jour non ouvré.</EmptyState>
      ) : view.spots.length === 0 ? (
        <EmptyState>Aucune place dans le parking pour l'instant.</EmptyState>
      ) : (
        <>
          {mine && (
            <Alert
              tone="info"
              action={
                <Button variant="ghost" size="small" disabled={action.pending} onClick={() => act(() => parkingApi.cancel(date), 'Réservation annulée.')}>
                  Annuler
                </Button>
              }
            >
              Vous avez la place {mine.number} ce jour-là.
            </Alert>
          )}
          <ParkingMap
            spots={view.spots}
            disabled={action.pending}
            onBook={mine ? undefined : (s) => act(() => parkingApi.book(date, s.spotId), `Place ${s.number} réservée.`)}
          />
        </>
      )}
    </Page>
  )
}
````

#### `frontends/parking/src/pages/LoginPage.tsx` — remplace entièrement

````tsx
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AuthLayout } from '@/components/layout'
import { Button, ErrorAlert, Field, Stack } from '@/components/ui'
import { useAuth } from '@/features/auth/AuthProvider'
import { useAction } from '@/lib/hooks/useAction'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const action = useAction()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (await action.run(() => login(email, password))) navigate('/', { replace: true })
  }

  return (
    <AuthLayout title="Parking d'entreprise" subtitle="Partage des places de parking attribuées">
      <ErrorAlert error={action.error} />

      <form onSubmit={onSubmit}>
        <Stack>
          <Field label="Email">
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Mot de passe">
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <Button variant="primary" type="submit" disabled={action.pending}>
            {action.pending ? 'Connexion…' : 'Se connecter'}
          </Button>
        </Stack>
      </form>
    </AuthLayout>
  )
}
````

#### `frontends/parking/src/pages/MySpotPage.tsx` — remplace entièrement

````tsx
import { useState } from 'react'
import { Page, Section } from '@/components/layout'
import { Alert, Button, Card, ErrorAlert, List, Loader, Row, Stack, Text } from '@/components/ui'
import { parkingApi } from '@/features/parking/api'
import { ReleaseCalendar } from '@/features/parking/components'
import { formatDayLong, nextWorkingDays } from '@/lib/dates'
import { useAction } from '@/lib/hooks/useAction'
import { useAsync } from '@/lib/hooks/useAsync'

export default function MySpotPage() {
  const situation = useAsync(() => parkingApi.me(), [])
  const [selected, setSelected] = useState<string[]>([])
  const action = useAction()

  async function act(request: () => Promise<unknown>, done: string) {
    if (!(await action.run(request, done))) return
    setSelected([])
    situation.reload()
  }

  const me = situation.data
  if (!me) return situation.error ? <ErrorAlert error={situation.error} onRetry={situation.reload} /> : <Loader />
  const upcoming = nextWorkingDays(15)

  return (
    <Page narrow>
      <h1>Ma place</h1>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      <ErrorAlert error={action.error} />
      <ErrorAlert error={situation.error} onRetry={situation.reload} />
      {me.spot ? (
        <Card>
          <Stack>
            <p>Vous êtes titulaire de la place <strong>{me.spot.number}</strong> ({me.spot.level}). Libérez-la les jours où vous êtes absent.</p>
            <ReleaseCalendar
              days={upcoming}
              released={me.releases}
              taken={me.releasesTaken}
              selected={selected}
              onSelectedChange={setSelected}
              onTakeBack={(d) => act(() => parkingApi.takeBack(d), `Place reprise pour le ${formatDayLong(d)}.`)}
              disabled={action.pending}
            />
            <Button variant="primary" disabled={selected.length === 0 || action.pending} onClick={() => act(() => parkingApi.release(selected), `${selected.length} jour(s) libéré(s).`)}>
              Libérer {selected.length} jour(s)
            </Button>
          </Stack>
        </Card>
      ) : (
        <Text as="p" tone="muted">Vous n'avez pas de place attitrée : réservez une place libérée depuis « Places du jour ».</Text>
      )}
      <Section title="Mes réservations">
        {me.bookings.length === 0 ? <Text as="p" tone="muted">Aucune.</Text> : (
          <List
            items={me.bookings}
            getKey={(b) => b.id}
            renderItem={(b) => (
              <Card>
                <Row justify="between">
                  <span>{formatDayLong(b.day)} — place <strong>{b.spotNumber}</strong> ({b.level})</span>
                  <Button variant="ghost" size="small" disabled={action.pending} onClick={() => act(() => parkingApi.cancel(b.day), 'Réservation annulée.')}>
                    Annuler
                  </Button>
                </Row>
              </Card>
            )}
          />
        )}
      </Section>
    </Page>
  )
}
````

#### `frontends/parking/src/pages/ParkingAdminPage.tsx` — remplace entièrement

````tsx
import { useState } from 'react'
import { Page } from '@/components/layout'
import { Alert, Card, ErrorAlert, Grid, Loader, Row, Stack, Text } from '@/components/ui'
import { parkingApi } from '@/features/parking/api'
import { SpotForm, SpotHolderTable, UsageList } from '@/features/parking/components'
import { currentMonth } from '@/lib/dates'
import { useAction } from '@/lib/hooks/useAction'
import { useAsync } from '@/lib/hooks/useAsync'

export default function ParkingAdminPage() {
  const [month, setMonth] = useState(currentMonth)
  const spots = useAsync(() => parkingApi.spots(), [])
  const people = useAsync(() => parkingApi.candidates(), [])
  // champ mois vidé : rien à charger
  const usage = useAsync(() => (month ? parkingApi.usage(month) : null), [month])
  const action = useAction()

  async function act(request: () => Promise<unknown>, done: string) {
    const ok = await action.run(request, done)
    if (ok) {
      spots.reload()
      usage.reload()
    }
    return ok
  }

  const loadError = spots.error ?? people.error ?? usage.error
  const retry = spots.error ? spots.reload : people.error ? people.reload : usage.reload

  return (
    <Page>
      <h1>Administration du parking</h1>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      <ErrorAlert error={action.error} />
      <ErrorAlert error={loadError} onRetry={retry} />
      <Grid>
        <Card>
          <h2>Places et titulaires</h2>
          {!spots.data ? (
            spots.loading && <Loader />
          ) : spots.data.length === 0 ? (
            <Text as="p" tone="muted">Aucune place : ajoutez la première ci-dessous.</Text>
          ) : (
            <SpotHolderTable
              spots={spots.data}
              people={people.data ?? []}
              disabled={action.pending}
              onHolderChange={(s, holderId) => act(() => parkingApi.setHolder(s.id, holderId), `Titulaire de ${s.number} mis à jour.`)}
            />
          )}
          <SpotForm pending={action.pending} onSubmit={(number, level) => act(() => parkingApi.createSpot(number, level), `Place ${number.toUpperCase()} ajoutée.`)} />
        </Card>
        <Card>
          <Stack gap="small">
            <Row justify="between">
              <h2>Utilisation</h2>
              <input type="month" aria-label="Mois" value={month} onChange={(e) => setMonth(e.target.value)} />
            </Row>
            {usage.loading && !usage.data ? <Loader /> : <UsageList usage={usage.data ?? []} />}
          </Stack>
        </Card>
      </Grid>
    </Page>
  )
}
````

#### `frontends/parking/src/styles/main.scss` — modification (diff)

````diff
@@ -75,21 +75,3 @@ ul {
   margin: 0;
   padding-left: 1.2rem;
 }
-
-// ---------- Page : Connexion ----------
-
-.login {
-  &__demo {
-    border-top: 1px solid $border;
-    padding-top: $space-4;
-
-    h2 {
-      font-size: 0.95rem;
-      margin-bottom: $space-2;
-    }
-
-    .table {
-      margin-bottom: $space-2;
-    }
-  }
-}
````

#### `frontends/parking/vite.config.ts` — remplace entièrement

````ts
import { fileURLToPath } from 'node:url'
import { defineConfig, type ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'

// Le backend n'autorise en CORS que les ports 5101 à 5111 (et il ne faut pas le modifier) :
// le front appelle donc /api sur sa propre origine et Vite relaie vers l'API.
const api: ProxyOptions = {
  target: process.env.API_URL ?? 'http://localhost:8080',
  // Sans en-tête Origin, Spring traite l'appel comme une requête du même site (pas de contrôle CORS).
  configure: (proxy) => proxy.on('proxyReq', (req) => req.removeHeader('origin')),
}

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5127, proxy: { '/api': api } },
  preview: { port: 5127, proxy: { '/api': api } },
})
````


**Vérifier**, backend lancé ([A.4](#a4-lancer-le-backend)) :

- build, lint:styles, build-storybook ;
- `npm run e2e` → **14 passed** (le `setup` + 13 tests), puis **une deuxième fois** → 14 passed (les tests se rejouent sur la même base) ;
- `npm run build && npm run preview`, puis dans un autre terminal `E2E_BASE_URL=http://localhost:5127 npm run e2e` → 14 passed (le build de production fonctionne, proxy compris) ;
- à la main, après connexion en `alice@example.com` / `alice-e2e-123` : changer de jour affiche « Chargement… » et jamais le plan de la veille ;
- **pannes simulées** (voir le README racine, « Simulation de latence et de pannes ») :

```bash
TOKEN=$(curl -s localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"change-me"}' | sed 's/.*"accessToken":"\([^"]*\)".*/\1/')
curl -s -X PUT localhost:8080/api/simulation/failure -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"mode":"FIXED","status":503}'
# dans le front : « Ma place » affiche l'erreur et un bouton « Réessayer »
curl -s -X PUT localhost:8080/api/simulation/failure -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"mode":"NONE"}'
# « Réessayer » charge la page
```

- Administration : un numéro invalide (`??`) affiche l'erreur de validation et **garde** la saisie ; attribuer à quelqu'un une deuxième place affiche « Cette personne est déjà titulaire de la place … ».

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
feat(api): branchement des appels au backend Spring

Suppression du bouchon (src/mocks) au profit de vrais appels HTTP :
- lib/api : client fetch JSON + jeton Bearer (en mémoire), erreurs
  ramenées au format ErrorResponse du backend (y compris réseau coupé et
  réponses non JSON), types communs
- features/auth/api.ts et features/parking/api.ts : un module par
  domaine, DTO typés recopiés de Swagger ; les composants métier
  importent désormais leurs types d'ici
- AuthProvider (features/auth) : login(email, mot de passe) appelle
  l'API et garde le jeton, logout l'oublie

Le backend n'autorise en CORS que les ports 5101 à 5111 et ce front
tourne sur 5127 : les URL sont relatives (/api) et relayées par Vite
(dev, preview) ou nginx (Docker), en-tête Origin retiré. Le backend
n'est pas modifié.

UX :
- hooks lib/hooks/useAsync (chargement, erreur, réessai, réponses
  périmées ignorées) et useAction (envoi unique, succès / erreur)
- ErrorAlert : spécialisation d'Alert (détail par champ, « Réessayer ») ;
  plus d'erreur avalée (liste des titulaires possibles)
- changement de jour : indicateur de chargement au lieu du plan du jour
  précédent ; boutons désactivés pendant un envoi ; messages de succès ;
  états vides (parking sans place) ; la saisie d'une nouvelle place est
  conservée si l'ajout échoue
- « aujourd'hui » et le mois courant calculés en heure locale
  (toISOString donnait la date UTC, fausse après minuit)

La page de connexion ne liste plus de comptes de démonstration : ils
n'existent pas côté backend et afficher des mots de passe est une
mauvaise pratique.

Tests E2E existants adaptés au vrai backend :
- e2e/seed.setup.ts (projet Playwright « setup ») recrée par l'API le
  jeu de données de l'ancien bouchon (comptes, places, titulaires,
  libérations, réservation d'Alice), de façon idempotente
- loginAs passe par le formulaire ; ajout d'une place avec un numéro
  unique ; nombre de barres d'utilisation = nombre de places
- exécution en série (base partagée), fuseau Europe/Paris
EOF
git push
```

---

## Étape 12 — Expiration du jeton et refresh token

**Objectif** : garder la session vivante sans redemander le mot de passe, et la terminer proprement quand ce n'est plus possible.

**Stockage :**

| Jeton | Où | Pourquoi |
|---|---|---|
| Accès (15 min) | mémoire (`lib/api/tokens.ts`) | jamais écrit dans le navigateur |
| Rafraîchissement (7 j) | `sessionStorage` (`parking.refreshToken`) | survit au rechargement, disparaît à la fermeture de l'onglet ; un cookie `HttpOnly` serait mieux mais demanderait de modifier le backend |

**Renouvellement** (`lib/api/client.ts`) :

1. **préventif** : si le jeton d'accès expire dans moins de 30 s (d'après `expiresIn`), `POST /api/auth/refresh` **avant** l'appel ;
2. **curatif** : un 401 sur une route protégée déclenche **un** renouvellement puis **un seul** nouvel essai ; si un appel parallèle a déjà renouvelé le jeton, on réessaie directement ;
3. **mutualisé** : les renouvellements simultanés partagent la même promesse (un seul `POST /refresh`) ;
4. **fin de session** : refresh refusé (400/401) → jetons effacés, retour à `/login` avec « Votre session a expiré » ; serveur injoignable → erreur réseau, la session est gardée.

**Navigation** : `AuthProvider` restaure la session au chargement (indicateur « Restauration de la session… ») ; `RequireAuth` mémorise la page demandée et `LoginPage` y ramène après la connexion. La route `/login` de `App.tsx` n'impose donc plus « / ».

#### `frontends/parking/src/app/App.tsx` — remplace entièrement

````tsx
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider'
import { RequireAuth } from '@/features/auth/RequireAuth'
import DayPage from '@/pages/DayPage'
import LoginPage from '@/pages/LoginPage'
import MySpotPage from '@/pages/MySpotPage'
import ParkingAdminPage from '@/pages/ParkingAdminPage'
import { AppLayout } from './AppLayout'


// Routes
function AppRoutes() {
  const { user } = useAuth()
  return (
    <AppLayout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<RequireAuth><DayPage /></RequireAuth>} />
        <Route path="/me" element={<RequireAuth><MySpotPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth admin><ParkingAdminPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </AppLayout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
````

#### `frontends/parking/src/features/auth/AuthProvider.tsx` — remplace entièrement

````tsx
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Loader } from '@/components/ui'
import { refreshSession, setSessionExpiredHandler } from '@/lib/api/client'
import { clearTokens, getRefreshToken, saveTokens } from '@/lib/api/tokens'
import type { UserDto } from '@/lib/api/types'
import { authApi } from './api'

interface AuthContextValue {
  /** Utilisateur connecté, null sinon. */
  user: UserDto | null
  /** Vrai si l'utilisateur a été déconnecté parce que sa session n'a pas pu être renouvelée. */
  sessionExpired: boolean
  /** Connexion ; lève une ApiError (401 BAD_CREDENTIALS, 403 ACCOUNT_DISABLED…). */
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  sessionExpired: false,
  login: async () => undefined,
  logout: () => undefined,
})

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}

export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée, pas de user connecté')
  return user
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)
  const [sessionExpired, setSessionExpired] = useState(false)
  // Au chargement, une session peut être restaurée à partir du jeton de rafraîchissement.
  const [restoring, setRestoring] = useState(() => getRefreshToken() !== null)

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null)
      setSessionExpired(true)
    })
    if (!getRefreshToken()) return
    refreshSession()
      .then((tokens) => setUser(tokens?.user ?? null))
      .catch(() => setUser(null)) // serveur injoignable : retour à la connexion, le jeton est conservé
      .finally(() => setRestoring(false))
  }, [])

  const value: AuthContextValue = {
    user,
    sessionExpired,
    login: async (email, password) => {
      const tokens = await authApi.login(email, password)
      saveTokens(tokens)
      setSessionExpired(false)
      setUser(tokens.user)
    },
    logout: () => {
      clearTokens()
      setSessionExpired(false)
      setUser(null)
    },
  }

  if (restoring) return <Loader label="Restauration de la session…" />
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
````

#### `frontends/parking/src/features/auth/RequireAuth.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from './AuthProvider'

/**
 * Protège une route : connexion obligatoire (la page demandée est mémorisée pour y revenir après
 * la connexion), et rôle ADMIN si `admin`. Le contrôle réel des droits reste fait par l'API.
 */
export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return <>{children}</>
}
````

#### `frontends/parking/src/lib/api/client.ts` — remplace entièrement

````ts
// Client HTTP de l'application : JSON, jeton Bearer, renouvellement des jetons, erreurs au format ErrorResponse.
// Les URL sont relatives (/api/...) : en développement, Vite relaie /api vers le backend (vite.config.ts),
// en production nginx fait de même (nginx.conf). Le navigateur ne fait donc jamais de requête cross-origin.
import { errorFromResponse, networkError } from './errors'
import { clearTokens, getAccessToken, getRefreshToken, isAccessTokenExpiring, saveTokens } from './tokens'
import type { TokenResponse } from './types'

type Query = Record<string, string | number | undefined>

const REFRESH_PATH = '/api/auth/refresh'
/** Routes publiques : jamais de jeton ni de renouvellement. */
const PUBLIC_PATHS = ['/api/auth/login', REFRESH_PATH]

let refreshing: Promise<TokenResponse | null> | null = null
let onSessionExpired: () => void = () => undefined

/** Appelé quand la session ne peut plus être renouvelée (jeton de rafraîchissement expiré ou refusé). */
export function setSessionExpiredHandler(handler: () => void): void {
  onSessionExpired = handler
}

/**
 * Échange le jeton de rafraîchissement contre un nouveau couple de jetons.
 * Les appels simultanés partagent le même renouvellement (un seul POST /refresh).
 * Renvoie null si la session est terminée ; lève une erreur réseau si le serveur est injoignable.
 */
export function refreshSession(): Promise<TokenResponse | null> {
  refreshing ??= (async () => {
    const refreshToken = getRefreshToken()
    if (!refreshToken) return null
    let res: Response
    try {
      res = await fetch(REFRESH_PATH, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken }) })
    } catch {
      throw networkError(REFRESH_PATH)
    }
    // 400 / 401 : jeton de rafraîchissement invalide ou expiré → la session est terminée.
    if (res.status === 400 || res.status === 401) {
      clearTokens()
      return null
    }
    if (!res.ok) throw await errorFromResponse(res, REFRESH_PATH)
    const tokens = (await res.json()) as TokenResponse
    saveTokens(tokens)
    return tokens
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

function withQuery(path: string, query?: Query): string {
  const params = new URLSearchParams()
  Object.entries(query ?? {}).forEach(([k, v]) => v !== undefined && v !== '' && params.set(k, String(v)))
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

async function send(method: string, url: string, body: unknown, authenticated: boolean): Promise<Response> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getAccessToken()
  if (authenticated && token) headers.Authorization = `Bearer ${token}`
  try {
    return await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    throw networkError(url)
  }
}

async function request<T>(method: string, path: string, body?: unknown, query?: Query): Promise<T> {
  const url = withQuery(path, query)
  const authenticated = !PUBLIC_PATHS.includes(path)

  // 1. Préventif : jeton d'accès expiré ou sur le point de l'être → renouvellement avant l'appel.
  if (authenticated && getRefreshToken() && isAccessTokenExpiring()) await refreshSession()

  const sentToken = getAccessToken()
  let res = await send(method, url, body, authenticated)

  // 2. Curatif : 401 malgré tout (jeton révoqué, horloge décalée…) → un renouvellement, un seul nouvel essai.
  //    Si un appel parallèle a déjà renouvelé le jeton pendant ce temps, on réessaie directement avec le nouveau.
  if (res.status === 401 && authenticated) {
    const renewed = getAccessToken() !== sentToken || (await refreshSession()) !== null
    if (renewed) res = await send(method, url, body, authenticated)
    else onSessionExpired()
  }

  if (!res.ok) throw await errorFromResponse(res, path)
  return (res.status === 204 ? undefined : await res.json()) as T
}

export const http = {
  get: <T>(path: string, query?: Query) => request<T>('GET', path, undefined, query),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: (path: string) => request<void>('DELETE', path),
}
````

#### `frontends/parking/src/lib/api/tokens.ts` — remplace entièrement

````ts
// Jetons de la session.
// - Jeton d'accès (15 min) : en mémoire uniquement, jamais écrit dans le navigateur.
// - Jeton de rafraîchissement (7 j) : en sessionStorage, pour survivre à un rechargement de la page.
//   Le backend le renvoie dans le corps JSON (pas de cookie HttpOnly possible sans modifier l'API) ;
//   sessionStorage limite son exposition à l'onglet et disparaît à sa fermeture.
import type { TokenResponse } from './types'

const REFRESH_KEY = 'parking.refreshToken'
/** Marge avant expiration à partir de laquelle on renouvelle le jeton d'accès. */
const EXPIRY_MARGIN_MS = 30_000

let accessToken: string | null = null
let expiresAt = 0

export function getAccessToken(): string | null {
  return accessToken
}

export function getRefreshToken(): string | null {
  return sessionStorage.getItem(REFRESH_KEY)
}

export function saveTokens(tokens: TokenResponse): void {
  accessToken = tokens.accessToken
  expiresAt = Date.now() + tokens.expiresIn * 1000
  sessionStorage.setItem(REFRESH_KEY, tokens.refreshToken)
}

export function clearTokens(): void {
  accessToken = null
  expiresAt = 0
  sessionStorage.removeItem(REFRESH_KEY)
}

/** Vrai si le jeton d'accès est absent ou expire dans moins de 30 s. */
export function isAccessTokenExpiring(): boolean {
  return !accessToken || Date.now() > expiresAt - EXPIRY_MARGIN_MS
}
````

#### `frontends/parking/src/pages/LoginPage.tsx` — modification (diff)

````diff
@@ -1,24 +1,28 @@
 import { useState, type FormEvent } from 'react'
-import { useNavigate } from 'react-router'
+import { Navigate, useLocation } from 'react-router'
 import { AuthLayout } from '@/components/layout'
-import { Button, ErrorAlert, Field, Stack } from '@/components/ui'
+import { Alert, Button, ErrorAlert, Field, Stack } from '@/components/ui'
 import { useAuth } from '@/features/auth/AuthProvider'
 import { useAction } from '@/lib/hooks/useAction'
 
 export default function LoginPage() {
-  const { login } = useAuth()
-  const navigate = useNavigate()
+  const { user, sessionExpired, login } = useAuth()
+  const location = useLocation()
   const [email, setEmail] = useState('')
   const [password, setPassword] = useState('')
   const action = useAction()
 
+  // Une fois connecté, retour à la page demandée avant la redirection vers la connexion.
+  if (user) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/'} replace />
+
   async function onSubmit(event: FormEvent) {
     event.preventDefault()
-    if (await action.run(() => login(email, password))) navigate('/', { replace: true })
+    await action.run(() => login(email, password))
   }
 
   return (
     <AuthLayout title="Parking d'entreprise" subtitle="Partage des places de parking attribuées">
+      {sessionExpired && !action.error && <Alert tone="info">Votre session a expiré : reconnectez-vous pour continuer.</Alert>}
       <ErrorAlert error={action.error} />
 
       <form onSubmit={onSubmit}>
````


**Vérifier :**

- build, build-storybook, `npm run e2e` → 14 passed ;
- connecte-toi, recharge la page (`F5`) : la session est conservée ; onglet *Application* des outils de développement → *Session Storage* : la clé `parking.refreshToken` existe ; onglet *Network* : un seul `POST /api/auth/refresh` au rechargement ;
- va sur http://localhost:5127/admin sans session → page de connexion → après connexion, retour sur `/admin` ;
- **expiration** : relance le backend avec `JWT_ACCESS_TTL=PT1M` (dans `.env`, ou en variable avec `java -jar`), connecte-toi, attends un peu plus d'une minute et change de page : *Network* montre `POST /api/auth/refresh` **avant** l'appel ;
- **refresh refusé** : dans *Session Storage*, remplace la valeur de `parking.refreshToken` par `x`, attends l'expiration du jeton d'accès (1 min) et change de page → retour à la connexion avec « Votre session a expiré », puis retour à la page après connexion ;
- **Déconnexion** : *Session Storage* est vide. Remets ensuite `JWT_ACCESS_TTL=PT15M`.

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
feat(auth): expiration du jeton et renouvellement par refresh token

Stockage (lib/api/tokens.ts) :
- jeton d'accès (15 min) en mémoire uniquement
- jeton de rafraîchissement (7 j) en sessionStorage : la session survit
  au rechargement, disparaît à la fermeture de l'onglet (le backend le
  renvoie dans le corps JSON, un cookie HttpOnly n'est pas possible)

Renouvellement (lib/api/client.ts) :
- préventif : jeton expiré ou à moins de 30 s de l'expiration
  (d'après expiresIn) → POST /api/auth/refresh avant l'appel
- curatif : 401 sur une route protégée → un renouvellement puis un seul
  nouvel essai ; si un appel parallèle a déjà renouvelé le jeton, on
  réessaie directement avec le nouveau
- les renouvellements simultanés sont mutualisés (un seul POST /refresh)
- refresh refusé (400/401) → jetons effacés, l'utilisateur revient à la
  connexion avec le message « session expirée » ; serveur injoignable
  → erreur réseau, la session est conservée

Navigation : au chargement, AuthProvider restaure la session
(indicateur pendant l'attente) ; RequireAuth mémorise la page demandée
et la connexion y ramène (la route /login n'impose plus « / »).
EOF
git push
```

---

## Étape 13 — Page de gestion des utilisateurs (CRUD)

**Objectif** : la page `/users`, réservée aux ADMIN (lien « Utilisateurs » dans la navigation), construite avec les composants existants et quelques nouveaux.

- Liste **paginée** (10 par page) et **recherche** sur le nom ou l'email, lancée à la validation (pas à chaque frappe).
- **Création** (mot de passe de 8 à 100 caractères), **modification** (rôle, activation du compte), **suppression** avec confirmation. La confirmation rappelle que la place attitrée est libérée et les réservations annulées ([A.4](#a4-lancer-le-backend), point 6).
- Erreurs par champ (400) **sous les champs**, erreurs métier (409 `EMAIL_ALREADY_USED`, `LAST_ADMIN_REQUIRED`) en alerte, saisie conservée. On ne peut pas supprimer son propre compte.

**Nouveaux composants :**

- génériques : **Checkbox**, **Pagination**, **SearchForm**, **SplitLayout** (liste + panneau latéral) ;
- évolutions : **Field** gagne `hint` / `error` et habille aussi les `<select>` (mixin Sass `control` dans `_tokens.scss`, partagé avec SearchForm) ; **Button** `danger` ; **Badge** `danger` ; **Card** `as="aside"` ; **PageHeader** accepte des actions à droite (la recherche) ;
- métier (`features/users`) : **UserForm** (création / modification), **UserTable** (spécialisation de Table) ; `features/users/api.ts`.

Détail : dans `UserTable`, une espace sépare le nom du badge (`{u.displayName}{' '}`). Le badge est le premier **élément** de la cellule, donc `:first-child` lui retire sa marge ; sans l'espace, « Administrateuradmin » est collé.

#### `frontends/parking/src/app/App.tsx` — remplace entièrement

````tsx
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider'
import { RequireAuth } from '@/features/auth/RequireAuth'
import DayPage from '@/pages/DayPage'
import LoginPage from '@/pages/LoginPage'
import MySpotPage from '@/pages/MySpotPage'
import ParkingAdminPage from '@/pages/ParkingAdminPage'
import UsersPage from '@/pages/UsersPage'
import { AppLayout } from './AppLayout'


// Routes
function AppRoutes() {
  const { user } = useAuth()
  return (
    <AppLayout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<RequireAuth><DayPage /></RequireAuth>} />
        <Route path="/me" element={<RequireAuth><MySpotPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth admin><ParkingAdminPage /></RequireAuth>} />
        <Route path="/users" element={<RequireAuth admin><UsersPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </AppLayout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
````

#### `frontends/parking/src/app/AppLayout.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import { AppLayout as Layout, type NavItem } from '@/components/layout'
import { useAuth } from '@/features/auth/AuthProvider'

const NAV: NavItem[] = [
  { to: '/', label: 'Places du jour', end: true },
  { to: '/me', label: 'Ma place' },
]

const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Administration' },
  { to: '/users', label: 'Utilisateurs' },
]

/** Branche le gabarit AppLayout sur la session : navigation selon le rôle, nom, déconnexion. */
export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  const isAdmin = user.role === 'ADMIN'
  return (
    <Layout brand="Parking d'entreprise" nav={isAdmin ? [...NAV, ...ADMIN_NAV] : NAV} userName={user.displayName} isAdmin={isAdmin} onLogout={logout}>
      {children}
    </Layout>
  )
}
````

#### `frontends/parking/src/components/layout/AppLayout/AppLayout.stories.tsx` — remplace entièrement

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { fn } from 'storybook/test'
import { AppLayout } from './AppLayout'

const nav = [
  { to: '/', label: 'Places du jour', end: true },
  { to: '/me', label: 'Ma place' },
]

const meta = {
  title: 'Layout/AppLayout',
  component: AppLayout,
  parameters: { layout: 'fullscreen' },
  // NavLink a besoin d'un routeur : la route initiale décide du lien actif.
  decorators: [(Story) => <MemoryRouter initialEntries={['/']}><Story /></MemoryRouter>],
  args: { brand: "Parking d'entreprise", nav, userName: 'Alice Martin', onLogout: fn(), children: <h1>Places du jour</h1> },
} satisfies Meta<typeof AppLayout>

export default meta
type Story = StoryObj<typeof meta>

export const User: Story = {}

export const Admin: Story = {
  args: { userName: 'Admin Démo', isAdmin: true, nav: [...nav, { to: '/admin', label: 'Administration' }, { to: '/users', label: 'Utilisateurs' }] },
}
````

#### `frontends/parking/src/components/layout/PageHeader/PageHeader.stories.tsx` — remplace entièrement

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SearchForm } from '@/components/ui'
import { PageHeader } from './PageHeader'

const meta = {
  title: 'Layout/PageHeader',
  component: PageHeader,
  args: { title: 'Places du jour' },
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const TitleOnly: Story = {}

export const WithSubtitle: Story = { args: { subtitle: '3 place(s) libre(s)' } }

/** Filtre à droite du titre (page Utilisateurs). */
export const WithAction: Story = {
  args: { title: 'Utilisateurs', children: <SearchForm label="Rechercher un utilisateur" placeholder="Nom ou email" onSearch={fn()} /> },
}
````

#### `frontends/parking/src/components/layout/PageHeader/PageHeader.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import './PageHeader.scss'

export interface PageHeaderProps {
  /** Titre de la page (unique `<h1>` de l'écran). */
  title: string
  /** Information résumée sous le titre (« 3 place(s) libre(s) »). */
  subtitle?: string
  /** Actions ou filtres affichés à droite du titre (recherche…). */
  children?: ReactNode
}

/** En-tête de page : titre et résumé à gauche, actions à droite, suivi d'un espacement avant le contenu. */
export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}
````

#### `frontends/parking/src/components/layout/SplitLayout/SplitLayout.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.split-layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: $space-3;
  align-items: start;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
}
````

#### `frontends/parking/src/components/layout/SplitLayout/SplitLayout.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '@/components/ui'
import { SplitLayout } from './SplitLayout'

const meta = {
  title: 'Layout/SplitLayout',
  component: SplitLayout,
  args: { children: <Card>Liste des utilisateurs</Card>, side: <Card as="aside">Formulaire</Card> },
} satisfies Meta<typeof SplitLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
````

#### `frontends/parking/src/components/layout/SplitLayout/SplitLayout.tsx` — nouveau

````tsx
import type { ReactNode } from 'react'
import './SplitLayout.scss'

export interface SplitLayoutProps {
  /** Contenu principal (colonne large). */
  children: ReactNode
  /** Panneau latéral de 300 px (formulaire, détail) ; passe sous le contenu en dessous de 900 px. */
  side: ReactNode
}

/** Deux colonnes : contenu principal + panneau latéral. */
export function SplitLayout({ children, side }: SplitLayoutProps) {
  return (
    <div className="split-layout">
      {children}
      {side}
    </div>
  )
}
````

#### `frontends/parking/src/components/layout/index.ts` — remplace entièrement

````ts
// Gabarits : structure des écrans (application, connexion, page, en-tête, section).
export { AppLayout, type AppLayoutProps, type NavItem } from './AppLayout/AppLayout'
export { AuthLayout, type AuthLayoutProps } from './AuthLayout/AuthLayout'
export { Page, type PageProps } from './Page/Page'
export { PageHeader, type PageHeaderProps } from './PageHeader/PageHeader'
export { Section, type SectionProps } from './Section/Section'
export { SplitLayout, type SplitLayoutProps } from './SplitLayout/SplitLayout'
````

#### `frontends/parking/src/components/ui/Badge/Badge.scss` — remplace entièrement

````scss
@use '../../../styles/tokens' as *;

.badge {
  display: inline-block;
  padding: 0.1rem 0.5rem;
  margin-left: $space-2;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: $bg;
  color: $text-muted;
  vertical-align: middle;
  white-space: nowrap;

  &:first-child {
    margin-left: 0;
  }

  &--accent {
    background: $accent-soft;
    color: $accent-dark;
  }

  &--danger {
    background: $danger-soft;
    color: $danger;
  }
}
````

#### `frontends/parking/src/components/ui/Badge/Badge.stories.tsx` — remplace entièrement

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'

const meta = {
  title: 'UI/Badge',
  component: Badge,
  args: { children: 'brouillon' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}

export const Accent: Story = { args: { tone: 'accent', children: 'admin' } }

export const Danger: Story = { args: { tone: 'danger', children: 'désactivé' } }

/** Après un texte, le badge prend une marge à gauche. */
export const AfterText: Story = {
  args: { tone: 'accent', children: 'admin' },
  render: (args) => (
    <span>
      Admin Démo<Badge {...args} />
    </span>
  ),
}
````

#### `frontends/parking/src/components/ui/Badge/Badge.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import './Badge.scss'

export interface BadgeProps {
  /** Couleur sémantique de l'étiquette. */
  tone?: 'neutral' | 'accent' | 'danger'
  children: ReactNode
}

/** Petite étiquette arrondie placée à côté d'un texte (rôle, statut…). */
export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return <span className={cx('badge', tone !== 'neutral' && `badge--${tone}`)}>{children}</span>
}
````

#### `frontends/parking/src/components/ui/Button/Button.scss` — modification (diff)

````diff
@@ -35,6 +35,15 @@
     }
   }
 
+  &--danger {
+    color: $danger;
+
+    &:hover:not(:disabled) {
+      border-color: $danger;
+      background: $danger-soft;
+    }
+  }
+
   &--ghost {
     background: transparent;
   }
````

#### `frontends/parking/src/components/ui/Button/Button.stories.tsx` — remplace entièrement

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from './Button'

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'Ajouter', onClick: fn() },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Primary: Story = { args: { variant: 'primary', children: 'Se connecter' } }

export const Danger: Story = { args: { variant: 'danger', children: 'Supprimer' } }

export const Ghost: Story = { args: { variant: 'ghost', children: 'Déconnexion' } }

export const Small: Story = { args: { size: 'small', variant: 'primary', children: 'Réserver' } }

export const Disabled: Story = { args: { variant: 'primary', disabled: true, children: 'Libérer 0 jour(s)' } }
````

#### `frontends/parking/src/components/ui/Button/Button.tsx` — remplace entièrement

````tsx
import type { ButtonHTMLAttributes } from 'react'
import { cx } from '@/lib/cx'
import './Button.scss'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'style'> {
  /** `primary` : action principale de l'écran · `danger` : action destructrice · `ghost` : action secondaire discrète. */
  variant?: 'default' | 'primary' | 'danger' | 'ghost'
  /** `small` : onglets, listes, en-têtes. */
  size?: 'medium' | 'small'
}

/**
 * Bouton d'action. Accepte tous les attributs natifs d'un `<button>` (onClick, disabled, role, aria-*…),
 * sauf `className` et `style` : l'apparence passe uniquement par `variant` et `size`.
 * `type="button"` par défaut : préciser `type="submit"` pour valider un formulaire.
 */
export function Button({ variant = 'default', size = 'medium', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('btn', variant !== 'default' && `btn--${variant}`, size === 'small' && 'btn--small')}
      {...props}
    />
  )
}
````

#### `frontends/parking/src/components/ui/Card/Card.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import './Card.scss'

export interface CardProps {
  /** Élément HTML rendu : `aside` pour un panneau latéral (formulaire à côté d'une liste). */
  as?: 'div' | 'aside'
  children: ReactNode
}

/** Surface blanche bordée et ombrée qui regroupe un contenu. */
export function Card({ as: Tag = 'div', children }: CardProps) {
  return <Tag className="card">{children}</Tag>
}
````

#### `frontends/parking/src/components/ui/Checkbox/Checkbox.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Checkbox } from './Checkbox'

const meta = {
  title: 'UI/Checkbox',
  component: Checkbox,
  args: { label: 'Compte actif', checked: false, onChange: fn() },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Unchecked: Story = {}

export const Checked: Story = { args: { checked: true } }

export const Disabled: Story = { args: { checked: true, disabled: true } }
````

#### `frontends/parking/src/components/ui/Checkbox/Checkbox.tsx` — nouveau

````tsx
export interface CheckboxProps {
  /** Texte affiché après la case. */
  label: string
  checked: boolean
  /** Reçoit directement le nouvel état coché. */
  onChange: (checked: boolean) => void
  disabled?: boolean
}

/** Case à cocher avec son libellé cliquable. */
export function Checkbox({ label, checked, onChange, disabled }: CheckboxProps) {
  return (
    <label>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /> {label}
    </label>
  )
}
````

#### `frontends/parking/src/components/ui/Field/Field.scss` — remplace entièrement

````scss
@use '../../../styles/tokens' as *;

.field {
  display: flex;
  flex-direction: column;
  gap: $space-1;

  > span {
    font-size: 0.85rem;
    font-weight: 500;
    color: $text-muted;
  }

  input,
  select {
    @include control;
    width: 100%;
  }

  &__error {
    color: $danger;
    font-size: 0.8rem;
  }

  &__hint {
    color: $text-muted;
    font-size: 0.8rem;
  }
}
````

#### `frontends/parking/src/components/ui/Field/Field.stories.tsx` — remplace entièrement

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Select } from '../Select/Select'
import { Field } from './Field'

const meta = {
  title: 'UI/Field',
  component: Field,
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
  args: { label: 'Email', children: <input type="email" placeholder="alice@example.com" /> },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const TextInput: Story = {}

export const Password: Story = { args: { label: 'Mot de passe', children: <input type="password" defaultValue="secret" /> } }

export const WithHint: Story = { args: { label: 'Mot de passe', hint: '8 à 100 caractères', children: <input type="password" /> } }

/** Erreur de validation renvoyée par l'API (remplace l'aide). */
export const WithError: Story = {
  args: { label: 'Email', hint: 'Adresse professionnelle', error: 'doit être une adresse e-mail valide', children: <input type="email" defaultValue="alice@" /> },
}

/** Une liste déroulante prend le même habillage qu'un champ texte. */
export const WithSelect: Story = {
  args: {
    label: 'Rôle',
    children: <Select value="USER" onChange={fn()} options={[{ value: 'USER', label: 'Utilisateur' }, { value: 'ADMIN', label: 'Administrateur' }]} />,
  },
}
````

#### `frontends/parking/src/components/ui/Field/Field.tsx` — remplace entièrement

````tsx
import type { ReactNode } from 'react'
import './Field.scss'

export interface FieldProps {
  /** Libellé du champ : il est relié au contrôle (le tout est un `<label>`). */
  label: string
  /** Le contrôle saisi : `<input>`, `<Select>`… */
  children: ReactNode
  /** Message d'aide affiché sous le contrôle. */
  hint?: string
  /** Message d'erreur affiché sous le contrôle (remplace l'aide). */
  error?: string
}

/** Champ de formulaire : libellé au-dessus du contrôle, qui reçoit l'habillage commun (bordure, focus, pleine largeur). */
export function Field({ label, children, hint, error }: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error ? <small className="field__error">{error}</small> : hint && <small className="field__hint">{hint}</small>}
    </label>
  )
}
````

#### `frontends/parking/src/components/ui/Pagination/Pagination.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $space-3;
  margin-top: $space-5;
  color: $text-muted;
  font-size: 0.9rem;
}
````

#### `frontends/parking/src/components/ui/Pagination/Pagination.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Pagination } from './Pagination'

const meta = {
  title: 'UI/Pagination',
  component: Pagination,
  args: { page: 1, totalPages: 4, onChange: fn() },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const Middle: Story = {}

export const FirstPage: Story = { args: { page: 0 } }

export const LastPage: Story = { args: { page: 3 } }

/** Une seule page : rien n'est affiché. */
export const SinglePage: Story = { args: { page: 0, totalPages: 1 } }
````

#### `frontends/parking/src/components/ui/Pagination/Pagination.tsx` — nouveau

````tsx
import { Button } from '../Button/Button'
import './Pagination.scss'

export interface PaginationProps {
  /** Page courante, à partir de 0 (comme l'API). */
  page: number
  totalPages: number
  onChange: (page: number) => void
}

/** Navigation entre les pages d'une liste ; n'affiche rien s'il n'y a qu'une page. */
export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null
  return (
    <nav className="pagination" aria-label="Pagination">
      <Button size="small" disabled={page <= 0} onClick={() => onChange(page - 1)}>
        ← Précédente
      </Button>
      <span>
        Page {page + 1} sur {totalPages}
      </span>
      <Button size="small" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
        Suivante →
      </Button>
    </nav>
  )
}
````

#### `frontends/parking/src/components/ui/SearchForm/SearchForm.scss` — nouveau

````scss
@use '../../../styles/tokens' as *;

.search-form {
  display: flex;
  gap: $space-2;

  input {
    @include control;
    min-width: 240px;
  }
}
````

#### `frontends/parking/src/components/ui/SearchForm/SearchForm.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SearchForm } from './SearchForm'

const meta = {
  title: 'UI/SearchForm',
  component: SearchForm,
  args: { label: 'Rechercher un utilisateur', placeholder: 'Nom ou email', onSearch: fn() },
} satisfies Meta<typeof SearchForm>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const WithTerm: Story = { args: { defaultValue: 'alice' } }
````

#### `frontends/parking/src/components/ui/SearchForm/SearchForm.tsx` — nouveau

````tsx
import { useState, type FormEvent } from 'react'
import { Button } from '../Button/Button'
import './SearchForm.scss'

export interface SearchFormProps {
  /** Nom accessible du champ (lu par les lecteurs d'écran). */
  label: string
  placeholder?: string
  /** Terme initial. */
  defaultValue?: string
  /** Reçoit le terme saisi (sans espaces superflus) à la validation (Entrée ou bouton). */
  onSearch: (term: string) => void
}

/** Champ de recherche + bouton : la recherche part à la validation, pas à chaque frappe. */
export function SearchForm({ label, placeholder, defaultValue = '', onSearch }: SearchFormProps) {
  const [term, setTerm] = useState(defaultValue)

  function submit(event: FormEvent) {
    event.preventDefault()
    onSearch(term.trim())
  }

  return (
    <form className="search-form" role="search" onSubmit={submit}>
      <input type="search" aria-label={label} placeholder={placeholder} value={term} onChange={(e) => setTerm(e.target.value)} />
      <Button type="submit">Rechercher</Button>
    </form>
  )
}
````

#### `frontends/parking/src/components/ui/Select/Select.tsx` — remplace entièrement

````tsx
import type { SelectHTMLAttributes } from 'react'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'style' | 'value' | 'onChange' | 'children'> {
  /** Valeur sélectionnée (`''` = aucune). */
  value: string
  options: SelectOption[]
  /** Reçoit directement la valeur choisie. */
  onChange: (value: string) => void
  /** Si fourni, ajoute en tête une option vide portant ce texte (« Sans titulaire »…). */
  placeholder?: string
}

/**
 * Liste déroulante native pilotée par un tableau d'options, sans habillage propre :
 * dans un `<Field>`, elle prend le style des champs ; seule (dans un tableau), le style natif.
 * Hors d'un `<Field>`, donner un `aria-label`.
 */
export function Select({ value, options, onChange, placeholder, ...props }: SelectProps) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
````

#### `frontends/parking/src/components/ui/index.ts` — remplace entièrement

````ts
// Bibliothèque de composants génériques : aucun ne connaît le métier (parking, utilisateurs…).
export { Alert, type AlertProps } from './Alert/Alert'
export { Badge, type BadgeProps } from './Badge/Badge'
export { Button, type ButtonProps } from './Button/Button'
export { EmptyState, type EmptyStateProps } from './EmptyState/EmptyState'
export { Loader, type LoaderProps } from './Loader/Loader'
export { Text, type TextProps } from './Text/Text'
export { Field, type FieldProps } from './Field/Field'
export { Select, type SelectOption, type SelectProps } from './Select/Select'
export { Card, type CardProps } from './Card/Card'
export { Grid, type GridProps } from './Grid/Grid'
export { Row, type RowProps } from './Row/Row'
export { Stack, type StackProps } from './Stack/Stack'
export { List, type ListProps } from './List/List'
export { ProgressBar, type ProgressBarProps } from './ProgressBar/ProgressBar'
export { Table, type TableColumn, type TableProps } from './Table/Table'
export { ErrorAlert, type ErrorAlertProps } from './ErrorAlert/ErrorAlert'
export { Checkbox, type CheckboxProps } from './Checkbox/Checkbox'
export { Pagination, type PaginationProps } from './Pagination/Pagination'
export { SearchForm, type SearchFormProps } from './SearchForm/SearchForm'
````

#### `frontends/parking/src/features/users/api.ts` — nouveau

````ts
// Endpoints /api/users/** (tag « Users » dans Swagger) — ADMIN uniquement.
import { http } from '@/lib/api/client'
import type { Page, Role, UserDto } from '@/lib/api/types'

export interface CreateUserRequest {
  email: string
  /** 8 à 100 caractères. */
  password: string
  displayName: string
  role: Role
}

export interface UpdateUserRequest {
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

const enc = encodeURIComponent

export const usersApi = {
  /** Page d'utilisateurs triés par nom ; `search` filtre sur l'email ou le nom. */
  list: (params: { page: number; size: number; search?: string }) => http.get<Page<UserDto>>('/api/users', params),
  /** 409 EMAIL_ALREADY_USED. */
  create: (req: CreateUserRequest) => http.post<UserDto>('/api/users', req),
  /** 409 LAST_ADMIN_REQUIRED (dernier admin actif), EMAIL_ALREADY_USED. */
  update: (userId: string, req: UpdateUserRequest) => http.put<UserDto>(`/api/users/${enc(userId)}`, req),
  /** 409 LAST_ADMIN_REQUIRED. Côté parking, sa place est libérée et ses réservations supprimées. */
  delete: (userId: string) => http.delete(`/api/users/${enc(userId)}`),
}
````

#### `frontends/parking/src/features/users/components/UserForm/UserForm.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Card } from '@/components/ui'
import { EMPTY_USER, UserForm } from './UserForm'

const meta = {
  title: 'Users/UserForm',
  component: UserForm,
  decorators: [(Story) => <div style={{ maxWidth: 300 }}><Card as="aside"><Story /></Card></div>],
  args: { mode: 'create', initial: EMPTY_USER, onSubmit: fn() },
} satisfies Meta<typeof UserForm>

export default meta
type Story = StoryObj<typeof meta>

export const Create: Story = {}

export const Edit: Story = {
  args: { mode: 'edit', initial: { ...EMPTY_USER, displayName: 'Hugo Titulaire', email: 'hugo@example.com' }, onCancel: fn() },
}

/** Erreurs de validation renvoyées par l'API, affichées sous chaque champ. */
export const WithFieldErrors: Story = {
  args: {
    initial: { ...EMPTY_USER, displayName: 'Léa', email: 'lea@', password: 'court' },
    fieldErrors: { email: 'doit être une adresse e-mail valide', password: 'la taille doit être comprise entre 8 et 100' },
  },
}

export const Pending: Story = { args: { pending: true } }
````

#### `frontends/parking/src/features/users/components/UserForm/UserForm.tsx` — nouveau

````tsx
import { useState, type FormEvent } from 'react'
import { Button, Checkbox, Field, Row, Select, Stack } from '@/components/ui'
import type { Role } from '@/lib/api/types'

export interface UserFormValues {
  displayName: string
  email: string
  /** Utilisé à la création uniquement. */
  password: string
  role: Role
  /** Compte actif (modification uniquement). */
  enabled: boolean
}

export const EMPTY_USER: UserFormValues = { displayName: '', email: '', password: '', role: 'USER', enabled: true }

const ROLES = [
  { value: 'USER', label: 'Utilisateur' },
  { value: 'ADMIN', label: 'Administrateur' },
]

export interface UserFormProps {
  /** `create` : avec mot de passe · `edit` : avec activation du compte. */
  mode: 'create' | 'edit'
  /** Valeurs de départ ; changer la `key` du composant pour le réinitialiser. */
  initial: UserFormValues
  onSubmit: (values: UserFormValues) => void
  /** Si fourni, affiche un bouton « Annuler ». */
  onCancel?: () => void
  /** Envoi en cours : le bouton de validation est désactivé. */
  pending?: boolean
  /** Erreurs par champ renvoyées par l'API (400 VALIDATION_ERROR). */
  fieldErrors?: Record<string, string>
}

/** Formulaire de création / modification d'un compte ; contrôles natifs (required, longueurs) + erreurs de l'API. */
export function UserForm({ mode, initial, onSubmit, onCancel, pending = false, fieldErrors = {} }: UserFormProps) {
  const [values, setValues] = useState(initial)
  const set = <K extends keyof UserFormValues>(key: K, value: UserFormValues[K]) => setValues((v) => ({ ...v, [key]: value }))

  function submit(event: FormEvent) {
    event.preventDefault()
    onSubmit(values)
  }

  return (
    <form onSubmit={submit}>
      <Stack>
        <h2>{mode === 'create' ? 'Nouvel utilisateur' : "Modifier l'utilisateur"}</h2>
        <Field label="Nom affiché" error={fieldErrors.displayName}>
          <input value={values.displayName} onChange={(e) => set('displayName', e.target.value)} required maxLength={100} />
        </Field>
        <Field label="Email" error={fieldErrors.email}>
          <input type="email" autoComplete="off" value={values.email} onChange={(e) => set('email', e.target.value)} required maxLength={255} />
        </Field>
        {mode === 'create' && (
          <Field label="Mot de passe" hint="8 à 100 caractères" error={fieldErrors.password}>
            <input type="password" autoComplete="new-password" value={values.password} onChange={(e) => set('password', e.target.value)} required minLength={8} maxLength={100} />
          </Field>
        )}
        <Field label="Rôle" error={fieldErrors.role}>
          <Select value={values.role} onChange={(role) => set('role', role as Role)} options={ROLES} />
        </Field>
        {mode === 'edit' && <Checkbox label="Compte actif" checked={values.enabled} onChange={(enabled) => set('enabled', enabled)} />}
        <Button variant="primary" type="submit" disabled={pending}>
          {mode === 'create' ? 'Créer' : 'Enregistrer'}
        </Button>
        {onCancel && (
          <Row>
            <Button variant="ghost" size="small" onClick={onCancel}>
              Annuler
            </Button>
          </Row>
        )}
      </Stack>
    </form>
  )
}
````

#### `frontends/parking/src/features/users/components/UserTable/UserTable.stories.tsx` — nouveau

````tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Card } from '@/components/ui'
import type { UserDto } from '@/lib/api/types'
import { UserTable } from './UserTable'

const user = (id: string, displayName: string, email: string, rest: Partial<UserDto> = {}): UserDto => ({
  id, displayName, email, role: 'USER', enabled: true, createdAt: '2026-12-01T09:00:00Z', updatedAt: '2026-12-01T09:00:00Z', ...rest,
})

const USERS = [
  user('u-admin', 'Administrateur', 'admin@example.com', { role: 'ADMIN' }),
  user('u-alice', 'Alice Martin', 'alice@example.com'),
  user('u-bob', 'Bob Durand', 'bob@example.com', { enabled: false }),
]

const meta = {
  title: 'Users/UserTable',
  component: UserTable,
  decorators: [(Story) => <Card><Story /></Card>],
  args: { users: USERS, currentUserId: 'u-admin', onEdit: fn(), onDelete: fn() },
} satisfies Meta<typeof UserTable>

export default meta
type Story = StoryObj<typeof meta>

/** Badges admin / désactivé ; l'admin connecté ne peut pas supprimer son propre compte. */
export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }
````

#### `frontends/parking/src/features/users/components/UserTable/UserTable.tsx` — nouveau

````tsx
import { Badge, Button, Row, Table } from '@/components/ui'
import type { UserDto } from '@/lib/api/types'

export interface UserTableProps {
  users: UserDto[]
  /** Utilisateur connecté : il ne peut pas supprimer son propre compte. */
  currentUserId?: string
  onEdit: (user: UserDto) => void
  onDelete: (user: UserDto) => void
  /** Désactive les actions (requête en cours). */
  disabled?: boolean
}

/** Tableau des comptes : nom et statuts (admin, désactivé), email, actions (spécialisation de Table). */
export function UserTable({ users, currentUserId, onEdit, onDelete, disabled = false }: UserTableProps) {
  return (
    <Table
      rows={users}
      rowKey={(u) => u.id}
      columns={[
        {
          key: 'name',
          header: 'Nom',
          render: (u) => (
            <>
              {u.displayName}{' '}
              {u.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
              {!u.enabled && <Badge tone="danger">désactivé</Badge>}
            </>
          ),
        },
        { key: 'email', header: 'Email', render: (u) => u.email },
        {
          key: 'actions',
          render: (u) => (
            <Row>
              <Button variant="ghost" size="small" disabled={disabled} onClick={() => onEdit(u)} aria-label={`Modifier ${u.displayName}`}>
                Modifier
              </Button>
              <Button variant="danger" size="small" disabled={disabled || u.id === currentUserId} onClick={() => onDelete(u)} aria-label={`Supprimer ${u.displayName}`}>
                Supprimer
              </Button>
            </Row>
          ),
        },
      ]}
    />
  )
}
````

#### `frontends/parking/src/features/users/components/index.ts` — nouveau

````ts
// Composants métier de la gestion des utilisateurs.
export { EMPTY_USER, UserForm, type UserFormProps, type UserFormValues } from './UserForm/UserForm'
export { UserTable, type UserTableProps } from './UserTable/UserTable'
````

#### `frontends/parking/src/lib/api/types.ts` — modification (diff)

````diff
@@ -39,3 +39,12 @@ export interface ApiError {
   /** Erreurs de validation (400 VALIDATION_ERROR) : champ → message. */
   fields?: Record<string, string>
 }
+
+/** Page de résultats (listes paginées). */
+export interface Page<T> {
+  content: T[]
+  page: number
+  size: number
+  totalElements: number
+  totalPages: number
+}
````

#### `frontends/parking/src/pages/UsersPage.tsx` — nouveau

````tsx
import { useState } from 'react'
import { Page, PageHeader, SplitLayout } from '@/components/layout'
import { Alert, Card, ErrorAlert, Loader, Pagination, SearchForm, Stack, Text } from '@/components/ui'
import { useUser } from '@/features/auth/AuthProvider'
import { usersApi } from '@/features/users/api'
import { EMPTY_USER, UserForm, UserTable, type UserFormValues } from '@/features/users/components'
import type { UserDto } from '@/lib/api/types'
import { useAction } from '@/lib/hooks/useAction'
import { useAsync } from '@/lib/hooks/useAsync'

const PAGE_SIZE = 10

export default function UsersPage() {
  const me = useUser()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<UserDto | null>(null)
  // incrémenté après un enregistrement pour remettre le formulaire à zéro
  const [formVersion, setFormVersion] = useState(0)
  const users = useAsync(() => usersApi.list({ page, size: PAGE_SIZE, search }), [page, search])
  const action = useAction()

  function edit(user: UserDto | null) {
    setEditing(user)
    setFormVersion((v) => v + 1)
  }

  async function save({ email, displayName, role, enabled, password }: UserFormValues) {
    const ok = await action.run(
      () => (editing ? usersApi.update(editing.id, { email, displayName, role, enabled }) : usersApi.create({ email, password, displayName, role })),
      editing ? 'Utilisateur modifié.' : 'Utilisateur créé.',
    )
    if (ok) {
      edit(null)
      users.reload()
    }
  }

  async function remove(user: UserDto) {
    if (!window.confirm(`Supprimer définitivement le compte de ${user.displayName} ? Sa place attitrée sera libérée et ses réservations annulées.`)) return
    if (!(await action.run(() => usersApi.delete(user.id), 'Utilisateur supprimé.'))) return
    if (editing?.id === user.id) edit(null)
    // dernier élément de la page supprimé : on revient à la page précédente
    if (users.data?.content.length === 1 && page > 0) setPage(page - 1)
    else users.reload()
  }

  function onSearch(term: string) {
    setSearch(term)
    setPage(0)
  }

  const list = users.data?.content
  return (
    <Page>
      <PageHeader title="Utilisateurs">
        <SearchForm label="Rechercher un utilisateur" placeholder="Nom ou email" onSearch={onSearch} />
      </PageHeader>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      {/* les erreurs par champ sont affichées dans le formulaire */}
      <ErrorAlert error={action.error?.fields ? null : action.error} />
      <ErrorAlert error={users.error} onRetry={users.reload} />
      <SplitLayout
        side={
          <Card as="aside">
            <UserForm
              key={`${editing?.id ?? 'new'}-${formVersion}`}
              mode={editing ? 'edit' : 'create'}
              initial={editing ? { ...EMPTY_USER, displayName: editing.displayName, email: editing.email, role: editing.role, enabled: editing.enabled } : EMPTY_USER}
              onSubmit={save}
              onCancel={editing ? () => edit(null) : undefined}
              pending={action.pending}
              fieldErrors={action.error?.fields}
            />
          </Card>
        }
      >
        <Stack>
          {users.loading && !list && <Loader />}
          {list?.length === 0 && <Text as="p" tone="muted">{search ? `Aucun utilisateur ne correspond à « ${search} ».` : 'Aucun utilisateur.'}</Text>}
          {list && list.length > 0 && (
            <Card>
              <UserTable users={list} currentUserId={me.id} onEdit={edit} onDelete={remove} disabled={action.pending} />
            </Card>
          )}
          <Pagination page={page} totalPages={users.data?.totalPages ?? 0} onChange={setPage} />
        </Stack>
      </SplitLayout>
    </Page>
  )
}
````

#### `frontends/parking/src/styles/_tokens.scss` — modification (diff)

````diff
@@ -56,3 +56,18 @@ $breakpoint: 720px;
     @content;
   }
 }
+
+// ---------- Mixins partagés ----------
+
+/// Habillage commun des contrôles de saisie (input, select) : Field, SearchForm.
+@mixin control {
+  padding: $space-2 $space-3;
+  border: 1px solid $border;
+  border-radius: $radius-small;
+  background: $surface;
+
+  &:focus {
+    outline: 2px solid $accent-soft;
+    border-color: $accent;
+  }
+}
````


**Vérifier**, backend lancé :

- build, lint:styles, build-storybook (99 stories), `npm run e2e` → 14 passed ;
- à la main (comptes de pagination de [A.4](#a4-lancer-le-backend) créés) : créer un compte ; recréer le même email → « Cet email est déjà utilisé », la saisie reste ; passer l'admin en Utilisateur → « L'application doit conserver au moins un administrateur actif » ; « Suivante → » affiche la page 2 ; attribuer une place à un compte (Administration), le supprimer (Utilisateurs) → la place repasse « Sans titulaire ».

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
feat(users): page de gestion des utilisateurs (CRUD)

Route /users réservée aux ADMIN (lien « Utilisateurs » dans la navigation).
- liste paginée (10 par page) et recherche sur le nom ou l'email
- création (mot de passe 8 à 100 caractères), modification (rôle,
  activation du compte), suppression avec confirmation ; la confirmation
  rappelle que la place attitrée est libérée et les réservations annulées
  (clés étrangères du parking : SET NULL / CASCADE)
- erreurs par champ (400) sous les champs, erreurs métier (409
  EMAIL_ALREADY_USED, LAST_ADMIN_REQUIRED) en alerte, saisie conservée
- on ne peut pas supprimer son propre compte

Nouveaux composants :
- UI génériques : Checkbox, Pagination, SearchForm, SplitLayout ; Field
  gagne aide / erreur et habille aussi les <select> (mixin Sass control
  partagé avec SearchForm) ; Button danger, Badge danger, Card as="aside",
  PageHeader avec actions à droite
- métier (features/users) : UserForm, UserTable (spécialisation de Table)
- features/users/api.ts : endpoints /api/users
EOF
git push
```

---

## Étape 14 — Test E2E de la page Utilisateurs

**Objectif** : couvrir la nouvelle page par un test de bout en bout, à côté de ceux de l'étape 2 : redirection vers la connexion puis retour à la page, création, recherche, modification (renommage, désactivation), suppression. L'email est unique à chaque exécution ; seuls des sélecteurs accessibles (rôles, libellés) sont utilisés.

#### `frontends/parking/e2e/users.spec.ts` — nouveau

````ts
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
````


**Vérifier** : `npm run e2e` → **15 passed**, deux fois de suite.

**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
test(e2e): parcours administrateur de la page Utilisateurs

S'ajoute aux tests existants (connexion, réservation, titulaire,
administration du parking), contre le vrai backend :
- une page protégée renvoie vers la connexion, puis y ramène
- création d'un compte, recherche, modification (renommage,
  désactivation), suppression
- sélecteurs accessibles (rôles, libellés) ; email unique à chaque
  exécution : le test se rejoue sur la même base
EOF
git push
```

---

## Étape 15 — README de la démarche

**Objectif** : expliquer la démarche à qui reprendra le projet. Le README du front remplace la description du front bouchonné ; le README racine (celui de la plateforme) reçoit une ligne qui y renvoie.

Adapte les passages propres au dépôt d'origine. En particulier, ton dépôt ne contiendra pas `REFAIRE-LE-TP.md` : retire la mention de ce fichier dans la ligne ajoutée au README racine et dans l'introduction du README du front.

#### `README.md` — modification (diff)

````diff
@@ -1,5 +1,7 @@
 # Plateforme API + mini-applications — EPITA MTI
 
+> **Front attribué : Parking d'entreprise** (`frontends/parking`). La démarche et les choix sont expliqués dans [`frontends/parking/README.md`](frontends/parking/README.md) ; pour refaire le TP à la main depuis l'archive du sujet, voir [`REFAIRE-LE-TP.md`](REFAIRE-LE-TP.md).
+
 Une API Spring Boot unique (authentification, utilisateurs, API des 56 mini-applications) et une application React par mini-application. Les fronts sont **bouchonnés** : ils n'appellent jamais le backend et fonctionnent seuls.
 
 La spécification qui fait foi est dans [`../CLAUDE.md`](../CLAUDE.md) (§5 pour les API de chaque projet).
````

#### `frontends/parking/README.md` — remplace entièrement

````markdown
# 27 — Parking d'entreprise (front React)

Les titulaires d'une place la libèrent les jours où ils sont absents ; les autres salariés réservent une place libérée (ou sans titulaire) pour la journée, au plus 7 jours à l'avance et une seule par jour. L'admin attribue les places et suit leur taux d'utilisation.

Ce dossier contient **le front attribué** (React 19, React Router, Vite, Sass, TypeScript strict). Au départ, il était bouchonné : les appels passaient par `src/mocks`, il n'y avait aucun composant et tout le CSS tenait dans une seule feuille. Il est maintenant branché sur l'**API Spring Boot fournie (`../../backend`), qui n'a pas été modifiée**.

Ce README explique comment lancer le projet, puis **la démarche suivie** (ordre des commits, vérifications) et **les choix techniques**, pour qu'un autre développeur puisse reprendre le travail. Pour refaire tout le TP à la main depuis l'archive du sujet, voir [`REFAIRE-LE-TP.md`](../../REFAIRE-LE-TP.md) à la racine du dépôt.

---

## Sommaire

1. [Démarrer](#1-démarrer)
2. [La démarche, commit par commit](#2-la-démarche-commit-par-commit)
3. [Architecture du code](#3-architecture-du-code)
4. [Bibliothèque de composants et Storybook](#4-bibliothèque-de-composants-et-storybook)
5. [Appels au backend](#5-appels-au-backend)
6. [Authentification, expiration et refresh token](#6-authentification-expiration-et-refresh-token)
7. [Gestion des utilisateurs (CRUD)](#7-gestion-des-utilisateurs-crud)
8. [Bonnes pratiques UX/UI](#8-bonnes-pratiques-uxui)
9. [Tests et vérifications](#9-tests-et-vérifications)
10. [Choix, limites connues et pistes](#10-choix-limites-connues-et-pistes)

---

## 1. Démarrer

### Prérequis

- **nvm** : la version de Node est fixée par `.nvmrc` (26.13.1, npm 11.20).
- **Docker** + Docker Compose pour le backend (et, si besoin, pour servir le front).

### 1.1 Lancer le backend (une fois)

```bash
cd ../../backend
cp .env.example .env          # mots de passe, JWT_SECRET, durée des jetons…
docker compose up --build -d  # PostgreSQL + API sur http://localhost:8080
```

- Swagger : http://localhost:8080/swagger-ui.html
- Au premier démarrage, l'API crée l'administrateur décrit dans `.env` : avec `.env.example`, c'est **admin@example.com / change-me**.
- La base est vide : ni place, ni autre compte (voir 1.4).

### 1.2 Lancer le front en développement

```bash
nvm install && nvm use   # lit .nvmrc
npm ci
npm run dev              # http://localhost:5127
```

Vite relaie `/api/*` vers `http://localhost:8080` (variable `API_URL` pour viser une autre adresse : `API_URL=http://autre:8080 npm run dev`). La [section 5](#5-appels-au-backend) explique pourquoi.

### 1.3 Commandes

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement sur le port 5127 (proxy `/api` → backend) |
| `npm run build` | Vérification TypeScript (strict) puis build Vite dans `dist/` |
| `npm run preview` | Sert le build de `dist/` sur le port 5127 (même proxy) |
| `npm run lint:styles` | Compile tous les fichiers `.scss` de `src` (détecte les erreurs Sass) |
| `npm run storybook` | Storybook sur http://localhost:6006 |
| `npm run build-storybook` | Storybook statique dans `storybook-static/` |
| `npm run e2e` | Tests de bout en bout Playwright (backend lancé, voir [§ 9](#9-tests-et-vérifications)) |
| `npm run e2e:ui` / `e2e:report` | Mode interactif / dernier rapport HTML |

Avec Docker, depuis ce dossier : `docker compose up --build -d` sert le build avec nginx sur le port 5127. nginx relaie `/api` vers le backend qui tourne sur la machine hôte (`host.docker.internal:8080`). Pour arrêter : `docker compose down`.

### 1.4 Premiers pas sur une base vide

1. Se connecter avec le compte admin.
2. **Utilisateurs** : créer quelques salariés (rôle Utilisateur).
3. **Administration** : ajouter des places (`A-01`, niveau `Sous-sol -1`…) et choisir leur titulaire.
4. Se reconnecter avec un titulaire : **Ma place** → cocher des jours d'absence → « Libérer ».
5. Se reconnecter avec un salarié sans place : **Places du jour** → choisir le jour → « Réserver ».

Raccourci : `npm run e2e` crée par l'API le jeu de données de l'ancien bouchon (Hugo et Inès titulaires, Alice et Bob sans place, places A-01 à B-02…). Mots de passe dans `e2e/helpers.ts`.

### 1.5 Routes

Toutes les routes sauf `/login` exigent d'être connecté. Les routes ADMIN renvoient un utilisateur simple vers l'accueil, et l'API refuse de toute façon (403).

| Route | Page | Accès | Description |
|---|---|---|---|
| `/login` | `LoginPage` | Public | Connexion (retour à la page demandée ensuite) |
| `/` | `DayPage` | Connecté | Plan des places pour un jour, réservation d'une place libre |
| `/me` | `MySpotPage` | Connecté | Libérations (titulaire) et mes réservations |
| `/admin` | `ParkingAdminPage` | ADMIN | Places, titulaires, taux d'utilisation |
| `/users` | `UsersPage` | ADMIN | **Nouvelle** : gestion des utilisateurs (CRUD) |

---

## 2. La démarche, commit par commit

### Point de départ : le travail déjà fait

Trois commits existaient avant cette démarche (Szymon Guzek) ; ils ont été **conservés et pris en compte** :

| Commit | Contenu | Ce qu'on en a fait |
|---|---|---|
| `chore: repo setup` | Import du backend et du front Parking de l'archive | Point de départ versionné, pour comparer avant / après. |
| `feat: tests: setup playwright and e2e tests` | Playwright + 13 tests sur les bouchons (connexion, réservation, titulaire, administration) | **Filet de sécurité** du refactoring : la suite a été relancée à chaque commit. Adaptée au vrai backend au branchement de l'API (étape 8). |
| `refactored app.tsx into app/ and features/` | `app/` (routes, en-tête), `features/auth/`, `lib/dates.ts`, alias `@/` | Structure **gardée et prolongée** : `features/parking`, `features/users`, `lib/api`, `lib/hooks`, imports `@/` partout (voir [§ 3](#3-architecture-du-code)). |

### Les étapes

Le principe : **séparer les changements de structure des changements de comportement**, et garder à chaque étape une application qui compile, s'affiche et fonctionne. Chaque commit a été vérifié (build TypeScript, compilation Sass, build Storybook, tests E2E, contrôle visuel ou parcours dans le navigateur), puis poussé. Chaque message de commit explique le quoi et le pourquoi (`git log`).

| # | Commit | Pourquoi à ce moment-là |
|---|---|---|
| 1 | `chore: mise en place de Storybook` | L'outil vient avant les composants : chacun est développé et documenté isolément dès sa création. |
| 2 | `refactor(styles): extraction des design tokens…` | Les variables Sass sortent de la feuille unique (`_tokens.scss`) et le CSS mort est supprimé, avant de répartir les styles par composant. |
| 3 → 7 | `feat(ui)…`, `feat(layout)…`, `feat(parking)…` | Création de la bibliothèque **par familles** : base, formulaire, mise en page, affichage, métier. Les pages sont migrées dans le même commit et le CSS correspondant quitte `main.scss`. Les bouchons sont encore en place : captures comparables **pixel à pixel** et tests E2E existants au vert. |
| 8 | `feat(api): branchement des appels au backend Spring` | Une fois l'interface stabilisée, les bouchons sont remplacés par de vrais appels ; états de chargement, d'erreur et de réessai ; tests E2E adaptés au backend. |
| 9 | `feat(auth): expiration du jeton et … refresh token` | Construit sur le client HTTP de l'étape 8. |
| 10 | `feat(users): page de gestion des utilisateurs (CRUD)` | Nouvelle fonctionnalité, construite avec les composants existants et quelques nouveaux (Pagination, SearchForm, Checkbox, SplitLayout, UserForm, UserTable). |
| 11 | `test(e2e): parcours administrateur de la page Utilisateurs` | Complète la suite existante sur la nouvelle page. |
| 12 | `docs: README de la démarche` | Ce document. |

**Pourquoi refactorer l'UI avant de brancher l'API ?** Tant que les données sont bouchonnées et l'heure figée, deux captures d'une même page sont strictement identiques. On peut donc prouver que le refactoring ne change pas le visuel, comme l'exige le sujet. Une fois le backend branché, les données changent et cette preuve n'est plus possible.

**Comment le « même rendu » a été vérifié :** un spec Playwright local (non versionné : seuls les tests exigés par le sujet sont poussés) capture 11 écrans à une date fixe (`page.clock.setFixedTime`, samedi 12/12/2026) : connexion, erreur de connexion, places du jour (avec ma réservation, jour non ouvré, jour avec places libres, après réservation), ma place (titulaire, avec un jour coché, sans place), administration, erreur de validation. Les captures de l'état initial servent de référence (`toHaveScreenshot`, **0 pixel de tolérance**) et ont été comparées à chaque commit des étapes 2 à 7 : aucun écart.

---

## 3. Architecture du code

```
src/
├── main.tsx                 # point d'entrée (styles globaux puis App)
├── app/                     # coquille de l'application
│   ├── App.tsx              #   fournisseur d'auth, routeur, routes
│   └── AppLayout.tsx        #   branche le gabarit AppLayout sur la session (navigation selon le rôle)
├── features/                # une fonctionnalité = son API, ses composants métier
│   ├── auth/                #   api.ts, AuthProvider (session, jetons), RequireAuth (garde de route)
│   ├── parking/             #   api.ts (endpoints + DTO), components/ (DayTabs, ParkingMap…)
│   └── users/               #   api.ts, components/ (UserForm, UserTable)
├── components/
│   ├── ui/                  # bibliothèque générique, aucun métier
│   └── layout/              # gabarits d'écran (AppLayout, AuthLayout, Page…)
├── lib/                     # outils sans métier
│   ├── api/                 #   client HTTP, jetons, erreurs, types communs
│   ├── hooks/               #   useAsync (chargements), useAction (actions utilisateur)
│   ├── dates.ts             #   jours ouvrés, formats, date du jour locale
│   └── cx.ts                #   composition de classes CSS
├── pages/                   # une page par route : données + composition, sans CSS
└── styles/
    ├── _tokens.scss         # design tokens + mixins (aucune règle émise)
    └── main.scss            # reset et éléments HTML de base uniquement
```

**Règles de dépendance** (vérifiables avec `grep`) :

- `components/ui` et `components/layout` ne connaissent ni l'API ni le métier. Ils sont réutilisables tels quels dans une autre mini-application.
- `features/*/components` s'appuient sur `ui` et sur les types (DTO) de leur `api.ts`, mais n'appellent jamais le réseau.
- Les **pages** orchestrent : elles chargent les données (hooks + `api`) et composent les composants. **Aucune page ne contient de `className` ni de `style`.**
- Imports avec l'alias `@/` (mis en place avant cette démarche), repris par Storybook via `vite.config.ts`. Les fichiers `.scss` utilisent des chemins relatifs, pour que `npm run lint:styles` (Sass seul) les compile.

---

## 4. Bibliothèque de composants et Storybook

### Principes

- **Composant autoporteur.** Un dossier par composant contient `Composant.tsx`, `Composant.scss` (importé par le composant lui-même) et `Composant.stories.tsx`. Un composant sans style propre (Select, Checkbox, ErrorAlert, SpotHolderTable…) n'a pas de `.scss`.
- **Contrat d'utilisation explicite.** Les props sont typées et commentées (JSDoc) ; l'onglet *Docs* de Storybook (`addon-docs`) les présente comme le contrat du composant. Les props décrivent l'**intention** (`variant="danger"`, `tone="muted"`, `size="small"`), jamais la présentation.
- **Pas de CSS dans les pages, garanti par le typage.** Les composants n'acceptent ni `className` ni `style` (attributs natifs repris avec `Omit<…, 'className' | 'style'>`). Une page ne peut donc pas « corriger » un style localement.
- **Généricité puis spécialisation** :
  - `Alert` → `ErrorAlert` (format d'erreur de l'API + « Réessayer ») ;
  - `Table<T>` → `SpotHolderTable`, `UserTable` ;
  - `ProgressBar` + `Stack` → `UsageList` ;
  - `Button` → `DayTabs`, `SpotCard`.
- **Design tokens.** Couleurs, espacements, rayons et ombres viennent de `styles/_tokens.scss` via `@use`. Le mixin `control` évite de dupliquer l'habillage des champs (Field, SearchForm).
- **Rendu d'origine conservé.** Les styles ont été déplacés tels quels. `Page` n'impose aucun espacement (dans ce front, les marges viennent des blocs), `List` garde le retrait à gauche d'origine, `Table` n'affiche pas de ligne d'en-tête si aucune colonne n'a de titre (liste des places de l'administration).

### Inventaire

| Famille | Composants |
|---|---|
| **UI – base** | `Button` (variant, size), `Badge` (tone), `Alert` (tone, action), `ErrorAlert`, `Loader`, `Text` (as, tone, size, strong), `EmptyState` |
| **UI – formulaire** | `Field` (label, hint, error), `Select` (options, placeholder), `Checkbox`, `SearchForm` |
| **UI – mise en page** | `Stack` (gap), `Row` (justify), `Grid` (deux colonnes), `Card` (as) |
| **UI – affichage** | `Table<T>` (colonnes typées), `List<T>`, `ProgressBar`, `Pagination` |
| **Gabarits** | `AppLayout` (navigation = données `NavItem[]`), `AuthLayout`, `Page` (narrow), `PageHeader` (sous-titre, actions), `Section`, `SplitLayout` |
| **Métier – parking** | `DayTabs`, `ParkingMap` / `SpotCard`, `ReleaseCalendar`, `SpotHolderTable`, `SpotForm`, `UsageList` |
| **Métier – utilisateurs** | `UserForm` (create / edit, erreurs par champ), `UserTable` |

99 stories couvrent les cas de chaque composant : variantes, états vide, désactivé, en erreur, en cours d'envoi, place libre / libérée / occupée / la mienne… Les stories métier utilisent des données fixes (`features/parking/components/fixtures.ts`).

```bash
npm run storybook   # http://localhost:6006
```

> Storybook **10** a été choisi plutôt que 11 : la version 11 exige TypeScript ≥ 5.9, alors que le projet est en 5.6. On évite ainsi de toucher la stack.

---

## 5. Appels au backend

### Pourquoi un proxy `/api`

Le backend n'autorise en CORS que les origines `localhost:5101` à `5111`. Ce front tourne sur le port 5127 et **le backend ne doit pas être modifié**. Le front appelle donc toujours des **URL relatives** (`/api/...`) sur sa propre origine :

- en développement (`npm run dev` / `preview`) : le proxy de Vite (`vite.config.ts`) relaie vers `API_URL` (par défaut `http://localhost:8080`) ;
- en production (Docker) : `nginx.conf` relaie `/api/` vers `host.docker.internal:8080`.

Dans les deux cas, l'en-tête `Origin` est retiré : Spring traite l'appel comme venant du même site et ne fait pas de contrôle CORS. Aucune adresse de backend n'est écrite dans le code du front.

### Client HTTP (`lib/api/client.ts`)

- JSON en entrée et en sortie, jeton `Authorization: Bearer` ajouté automatiquement, renouvellement des jetons (voir [§ 6](#6-authentification-expiration-et-refresh-token)).
- **Une seule forme d'erreur** dans toute l'application, celle du backend (`ApiError` = `ErrorResponse` : `status`, `code`, `message`, `fields`). Réseau coupé : `status: 0`, `code: NETWORK_ERROR` ; réponse non JSON (proxy, 502…) : message générique.
- Un module par fonctionnalité (`features/auth/api.ts`, `features/parking/api.ts`, `features/users/api.ts`), avec des DTO typés recopiés de Swagger.

### Hooks (`lib/hooks`)

- **`useAsync(load, deps)`** : chargement au montage et à chaque changement de dépendances ; renvoie `{ data, error, loading, reload }`. Les réponses arrivées après un changement de dépendances sont ignorées. `load` peut renvoyer `null` pour ne rien charger (champ mois vidé).
- **`useAction()`** : action utilisateur (réserver, libérer, créer…) ; renvoie `{ run, pending, error, success }`. `pending` désactive les boutons pour empêcher le double envoi.

---

## 6. Authentification, expiration et refresh token

### Stockage

| Jeton | Durée (backend) | Où | Pourquoi |
|---|---|---|---|
| Accès | 15 min (`JWT_ACCESS_TTL`) | **Mémoire** uniquement (`lib/api/tokens.ts`) | Jamais écrit dans le navigateur, donc inaccessible à un script injecté qui lirait le stockage. |
| Rafraîchissement | 7 j (`JWT_REFRESH_TTL`) | **sessionStorage** (`parking.refreshToken`) | Garde la session après un rechargement. Limité à l'onglet et effacé à sa fermeture. |

Compromis assumé : le backend renvoie le refresh token **dans le corps JSON**. La solution idéale, un cookie `HttpOnly`, demanderait de modifier l'API. sessionStorage reste lisible par du JavaScript (exposition en cas de faille XSS), mais moins longtemps et moins largement que localStorage.

### Renouvellement (`lib/api/client.ts`)

1. **Préventif.** Avant chaque appel protégé, si le jeton d'accès expire dans moins de 30 s (calculé à partir de `expiresIn`), le client appelle `POST /api/auth/refresh` d'abord.
2. **Curatif.** Si un appel reçoit quand même un 401, le client fait **un** renouvellement puis **un seul** nouvel essai. Si un appel parallèle a déjà renouvelé le jeton, il réessaie directement avec le nouveau.
3. **Mutualisé.** Les appels simultanés qui ont besoin d'un renouvellement partagent le même `POST /refresh`.
4. **Fin de session.** Refresh refusé (400/401) : jetons effacés, retour à `/login` avec « Votre session a expiré », puis retour à la page où l'utilisateur était. Serveur injoignable : la session est conservée et une erreur réseau est affichée.

### Cycle de vie

- **Connexion** : `POST /api/auth/login`, puis redirection vers la page demandée (mémorisée par `RequireAuth`).
- **Rechargement** : `AuthProvider` restaure la session à partir du refresh token, avec l'indicateur « Restauration de la session… ».
- **Déconnexion** : jetons effacés. Le backend n'a pas d'endpoint de déconnexion : un JWT reste valide jusqu'à son expiration.
- Les gardes de route sont un **confort d'interface** : c'est l'API qui contrôle réellement les droits (401/403).

---

## 7. Gestion des utilisateurs (CRUD)

Page `/users`, réservée aux ADMIN (endpoints `/api/users`).

- Liste **paginée** (10 par page) et **recherche** sur le nom ou l'email, lancée à la validation.
- **Création** (nom, email, mot de passe de 8 à 100 caractères, rôle), **modification** (dont l'activation du compte), **suppression** avec confirmation. La confirmation rappelle les conséquences côté parking : la place attitrée est libérée (`holder_id` → `NULL`) et les réservations sont supprimées (`ON DELETE CASCADE`).
- Erreurs : validation (400) **sous chaque champ** ; erreurs métier (409 `EMAIL_ALREADY_USED`, `LAST_ADMIN_REQUIRED`) en alerte, saisie conservée.
- On ne peut pas supprimer son propre compte (bouton désactivé). La règle « il reste toujours un admin actif » est appliquée par le backend.

---

## 8. Bonnes pratiques UX/UI

- **Chargement** : `Loader` (`role="status"`) tant qu'aucune donnée n'est disponible. En changeant de jour, le plan du jour précédent n'est plus affiché pendant le chargement (on ne peut pas réserver sur le mauvais jour).
- **Erreurs** : message en français venant de l'API, détail par champ, bouton **« Réessayer »** sur les chargements, erreurs réseau explicites. Avant, la liste des titulaires possibles avalait son erreur (`.catch(() => setPeople([]))`).
- **Actions** : boutons désactivés pendant l'envoi, message de succès (« Place B-01 réservée. », « 2 jour(s) libéré(s). »…), confirmation avant suppression d'un compte. La saisie d'une nouvelle place est conservée si l'ajout échoue (elle était vidée).
- **États vides** : parking sans place, aucune réservation, aucun utilisateur trouvé.
- **Corrections** : cliquer sur la date d'un jour libéré ne déclenche plus « Reprendre » (c'était un `<label>` autour du bouton) ; « aujourd'hui » et le mois courant sont calculés en heure locale (`toISOString()` donnait la date UTC, fausse entre minuit et 1 h, 2 h en été).
- **Accessibilité** : alertes d'erreur en `role="alert"`, confirmations en `role="status"`, libellés reliés aux champs, `aria-label` sur les champs sans libellé visible (numéro et niveau d'une place, mois, titulaire d'une place, barres d'utilisation), onglets des jours en `role="tab"`, landmarks (`main`, `nav`, `aside`, `search`). Les tests E2E n'utilisent que des sélecteurs accessibles.

---

## 9. Tests et vérifications

### Tests de bout en bout (versionnés)

`npm run e2e` lance 15 tests Playwright contre le **vrai backend** (lancé au préalable, [§ 1.1](#11-lancer-le-backend-une-fois)) :

- `e2e/seed.setup.ts` (projet `setup`, exécuté d'abord) recrée par l'API le jeu de données de l'ancien bouchon : comptes Hugo, Inès, Alice, Bob ; places A-01 à B-02 et leurs titulaires ; libérations d'A-01 (2 prochains jours ouvrés) et d'A-02 (3e) ; réservation d'A-01 par Alice. Chaque étape est **idempotente** : on peut relancer sur la même base.
- Tests repris de l'existant : `auth.spec.ts` (connexion, erreur, déconnexion, gardes de route), `booking.spec.ts` (réserver / annuler, une place par jour), `holder.spec.ts` (libérer / reprendre), `admin.spec.ts` (accès, ajout d'une place, taux d'utilisation).
- Ajouté : `users.spec.ts` (redirection puis retour à la page, création, recherche, modification, suppression).
- Exécution **en série** (`workers: 1`) : les tests partagent la base. Fuseau `Europe/Paris`, celui du backend.

```bash
npx playwright install chromium   # la première fois
npm run e2e                        # Playwright démarre lui-même le serveur Vite
E2E_BASE_URL=http://localhost:5127 npm run e2e   # contre un front déjà lancé (preview, Docker)
```

Si le compte admin n'est pas celui de `.env.example` : `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`.

### Vérifications faites pendant le développement (non versionnées)

Seuls les tests exigés par le sujet (stories + E2E) sont poussés. Le reste a été vérifié avec des specs Playwright locaux, contre le backend lancé en local (PostgreSQL 16 + `java -jar`, même configuration que `.env.example`) :

- **non-régression visuelle** des étapes 2 à 7 (voir [§ 2](#2-la-démarche-commit-par-commit)) ;
- **pannes et latence simulées** (`PUT /api/simulation/failure` et `/latency`, voir le README racine) : message d'erreur puis « Réessayer », indicateur de chargement entre deux jours ;
- **cycle de vie des jetons** : session restaurée au rechargement (un refresh), renouvellement préventif (horloge avancée de 16 min), renouvellement curatif avec trois appels en 401 simultanés (un seul refresh), refresh refusé (retour à la connexion avec message, puis retour à la page), déconnexion (sessionStorage vide) ;
- **page Utilisateurs** : conflits 409, dernier admin, suppression d'un titulaire (sa place redevient libre), pagination ;
- **build de production** servi par `vite preview` : suite E2E rejouée dessus avec succès (`E2E_BASE_URL`). L'image Docker (nginx) n'a pas pu être construite sur le poste de travail (démon Docker indisponible) : à valider avec `docker compose up --build`.

---

## 10. Choix, limites connues et pistes

**Choix**

- Stack inchangée (React, React Router, Vite, Sass). Ajouts en dépendances de développement uniquement : Storybook 10 (+ addon-docs). `@playwright/test` et `@types/node` étaient déjà là.
- Les comptes de démonstration ont disparu de la page de connexion : ils n'existent pas côté backend, et afficher des mots de passe est une mauvaise pratique.
- `src/mocks` est supprimé : toutes les données viennent de l'API.
- Dépôt Git en SHA-1 : le clone d'origine était en SHA-256, format que GitHub refuse ; l'historique a été converti (`git fast-export | git fast-import`) sans changer auteurs, dates ni contenus.

**Limites connues**

- Les dates sont calculées dans le **fuseau du navigateur** ; le backend raisonne en **heure de Paris**. Hors de ce fuseau, « aujourd'hui » peut différer d'un jour autour de minuit.
- `admin.spec.ts` ajoute une place (`Exxxx`) à chaque lancement et l'API ne permet pas d'en supprimer : utiliser une base dédiée aux tests.
- Colonne des numéros de `UsageList` fixée à 60 px (rendu d'origine) : un numéro de plus de 5 caractères déborde.
- Refresh token en sessionStorage : compromis expliqué au [§ 6](#6-authentification-expiration-et-refresh-token).
- Latence simulée `HIGH` (60 s) : pas de délai maximal côté front ; nginx coupe à 90 s (`proxy_read_timeout`).

**Pistes**

- Tests unitaires (Vitest) du client HTTP (renouvellement, mutualisation) et des hooks.
- Tests d'interaction dans Storybook (`play`) et contrôle visuel automatisé des stories.
- ESLint et Prettier partagés.
- Retours d'action non bloquants (toasts) plutôt qu'une alerte en haut de page.
````


**Commiter et pousser :**

```bash
git add -A
git commit -F- <<'EOF'
docs: README de la démarche

frontends/parking/README.md remplace la description du front bouchonné :
démarrage (backend fourni, nvm, commandes, premiers pas sur une base
vide), travail existant repris (Playwright, structure app/ features/
lib/), démarche commit par commit et vérifications de non-régression,
architecture et règles de dépendance, bibliothèque de composants,
proxy /api et client HTTP, stratégie des jetons et du refresh token,
page Utilisateurs, bonnes pratiques UX/UI, tests, limites connues et
pistes de reprise. Le README racine (plateforme) y renvoie.
EOF
git push
```

---

# Partie C — Pour finir

## Historique attendu

`git log --oneline` (du plus récent au plus ancien) :

```
docs: README de la démarche
test(e2e): parcours administrateur de la page Utilisateurs
feat(users): page de gestion des utilisateurs (CRUD)
feat(auth): expiration du jeton et renouvellement par refresh token
feat(api): branchement des appels au backend Spring
feat(parking): composants métier DayTabs, ParkingMap, ReleaseCalendar, SpotHolderTable, SpotForm, UsageList
feat(ui): composants d'affichage Table, List, ProgressBar
feat(layout): primitives et gabarits de mise en page
feat(ui): composants de formulaire Field, Select
feat(ui): composants de base Button, Badge, Alert, Loader, Text, EmptyState
refactor(styles): extraction des design tokens et suppression du CSS mort
chore: mise en place de Storybook
refactored app.tsx into app/ and features/
feat: tests: setup playwright and e2e tests
chore: repo setup
```

## Dernières vérifications avant le rendu

Dans `frontends/parking`, backend lancé :

```bash
npm ci && npm run build && npm run lint:styles && npm run build-storybook
npm run e2e                                  # 15 passed
grep -rn "className\|style=" src/pages       # aucun résultat
git -C ../.. status                          # rien à commiter
git -C ../.. log origin/main --oneline | head -1   # le dernier commit est poussé
```

Et, si Docker fonctionne : `docker compose up --build -d` dans `frontends/parking`, puis http://localhost:5127 (connexion, une page de chaque type), puis `E2E_BASE_URL=http://localhost:5127 npm run e2e`. **Cette vérification n'a pas pu être faite dans le TP d'origine** (Docker indisponible) : c'est la seule partie du rendu qui n'a jamais été testée.

## Pièges rencontrés

| Symptôme | Cause | Solution |
|---|---|---|
| `fatal: the receiving end does not support this repository's hash algorithm` au push | Dépôt créé en SHA-256 | `git init --object-format=sha1` ([A.3](#a3-créer-le-dépôt-github-et-régler-git)) ; pour un dépôt existant : `git fast-export --all \| (cd nouveau-depot-sha1 && git fast-import)` |
| `npm create storybook` installe la version 11, le build TypeScript casse | Storybook 11 exige TypeScript ≥ 5.9 | Installer Storybook 10 à la main ([étape 4](#étape-4--mettre-en-place-storybook)) |
| Appels refusés en CORS, ou `403 Invalid CORS request` | Le backend n'autorise que les ports 5101 à 5111 | URL relatives `/api` + proxy Vite / nginx qui retire `Origin` ([étape 11](#étape-11--brancher-le-backend)) |
| Docker Desktop plante pendant le téléchargement des images | Instabilité de Docker Desktop (moteur QEMU) | Lancer le backend sans Docker ([A.4](#a4-lancer-le-backend)) |
| La comparaison visuelle échoue alors que rien n'a changé | Captures non figées (date, chargement en cours) | `page.clock.setFixedTime` (et pas `clock.install`, qui figerait aussi les délais du bouchon) ; attendre la fin de « Chargement… » |
| Un écart visuel après avoir déplacé du CSS | Ordre de chargement des feuilles | `main.scss` importé **avant** `App` dans `main.tsx` ([étape 6](#étape-6--composants-de-base)) |
| Les tests E2E échouent au deuxième lancement | La base garde les données (place `C-01` déjà créée…) | Seed idempotent, numéro de place unique, exécution en série ([étape 11](#étape-11--brancher-le-backend)) |
| Les comptes `hugo123`, `bob123` ne peuvent pas être recréés | Mot de passe < 8 caractères refusé par `POST /api/users` | Mots de passe des tests différents de ceux du bouchon (`e2e/helpers.ts`) |
| Un numéro de place déborde sur sa barre d'utilisation | Colonne de 60 px (rendu d'origine) | Numéros courts ; le test utilise `E` + 4 caractères |
| `npm run lint:styles` ne trouve pas `@/styles/tokens` | Sass seul ne connaît pas l'alias de Vite | Chemins relatifs dans les `.scss` |
| Le badge « admin » colle au nom dans un tableau | `:first-child` retire la marge du badge, premier élément de la cellule | Une espace entre le nom et le badge ([étape 13](#étape-13--page-de-gestion-des-utilisateurs-crud)) |

## Tout arrêter

```bash
# front : Ctrl+C dans les terminaux de npm run dev / storybook ; en Docker : docker compose down (dans frontends/parking)
# backend (dans ~/tp-react/source/backend) :
docker compose down          # ajoute -v pour effacer aussi la base
```
