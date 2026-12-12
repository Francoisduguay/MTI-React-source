# 27 — Parking d'entreprise

Les titulaires d'une place la libèrent les jours où ils sont absents ; les autres salariés réservent une place libérée (ou sans titulaire) pour la journée, au plus 7 jours à l'avance et une seule par jour. L'admin attribue les places et suit leur taux d'utilisation.

Application React (TypeScript strict, Vite, React Router, Sass). Les appels à l'API sont **bouchonnés** dans `src/mocks/api.ts` : l'application fonctionne seule, sans backend. Les données de démonstration (`src/mocks/data.ts`) sont en mémoire et réinitialisées à chaque rechargement.

Spécification de l'API : [`project/CLAUDE.md`](../../../CLAUDE.md), §5.27.

## Démarrer

Version de Node : **26.13.1** (fichier `.nvmrc`), avec npm 11.20 ; Vite 8.3, React 19.3 et React Router 8.5.

```bash
nvm use            # lit .nvmrc (nvm install si la version manque)
npm install
npm run dev        # http://localhost:5127
```

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement sur le port 5127 |
| `npm run build` | Vérification TypeScript (strict) puis build Vite dans `dist/` |
| `npm run preview` | Sert le build de `dist/` sur le port 5127 |
| `npm run lint:styles` | Vérifie que la feuille Sass `src/styles/main.scss` compile |

Avec Docker, depuis ce dossier : `docker compose up --build -d` (même port), `docker compose down` pour arrêter.

## Comptes de démonstration

Rappelés sur la page de connexion (bouton « Utiliser »).

| E-mail | Mot de passe | Rôle |
|---|---|---|
| admin@example.com | admin123 | ADMIN |
| hugo@example.com | hugo123 | USER — titulaire de la place A-01 |
| ines@example.com | ines123 | USER — titulaire de la place A-02 |
| alice@example.com | alice123 | USER — sans place attitrée |
| bob@example.com | bob123 | USER — sans place attitrée |

## Routes

Toutes les routes, sauf `/login`, exigent d'être connecté. Les routes **ADMIN** redirigent un utilisateur simple vers l'accueil.

| Route | Page | Accès | Description |
|---|---|---|---|
| `/login` | `LoginPage` | Public | Connexion |
| `/` | `DayPage` | Connecté | Plan des places pour un jour, réservation d'une place libre |
| `/me` | `MySpotPage` | Connecté | Libérations (titulaire) et mes réservations |
| `/admin` | `ParkingAdminPage` | ADMIN | Places, titulaires, taux d'utilisation |

## Endpoints bouchonnés

Mêmes routes, DTO, règles métier et format d'erreur que l'API Spring Boot.

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/parking/days/{date}`
- `GET /api/parking/me`
- `POST /api/parking/me/releases` — titulaire, jours ouvrés à venir
- `DELETE /api/parking/me/releases/{date}` — si personne n'a réservé
- `POST /api/parking/days/{date}/bookings` — une place par jour, 7 jours à l'avance au plus
- `DELETE /api/parking/days/{date}/bookings/me`
- `GET /api/parking/spots` — ADMIN
- `POST /api/parking/spots` — ADMIN
- `PUT /api/parking/spots/{id}/holder` — ADMIN, une place par titulaire
- `GET /api/parking/admin/usage?month=` — ADMIN
- `GET /api/parking/candidates`

## Organisation

```
src/
├── main.tsx          # point d'entrée
├── App.tsx           # contexte d'authentification, en-tête, routes
├── pages/            # une page par route
├── mocks/api.ts      # API bouchonnée (mockApi)
├── mocks/data.ts     # données de démonstration
└── styles/main.scss  # feuille de style unique
```
