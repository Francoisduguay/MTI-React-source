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
