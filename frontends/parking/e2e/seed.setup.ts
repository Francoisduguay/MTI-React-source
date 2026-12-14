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
