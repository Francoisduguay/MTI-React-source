// Données de démonstration, chargées en mémoire au démarrage de l'application.

import { nextWorkingDays } from '@/lib/dates'
import type { Role } from './api'

export interface MockUser {
  id: string
  email: string
  password: string
  displayName: string
  role: Role
  enabled: boolean
  note?: string
}

export const users: MockUser[] = [
  { id: 'u-admin', email: 'admin@example.com', password: 'admin123', displayName: 'Admin Démo', role: 'ADMIN', enabled: true },
  { id: 'u-hugo', email: 'hugo@example.com', password: 'hugo123', displayName: 'Hugo Titulaire', role: 'USER', enabled: true, note: 'titulaire de la place A-01' },
  { id: 'u-ines', email: 'ines@example.com', password: 'ines123', displayName: 'Inès Titulaire', role: 'USER', enabled: true, note: 'titulaire de la place A-02' },
  { id: 'u-alice', email: 'alice@example.com', password: 'alice123', displayName: 'Alice Martin', role: 'USER', enabled: true, note: 'sans place attitrée' },
  { id: 'u-bob', email: 'bob@example.com', password: 'bob123', displayName: 'Bob Durand', role: 'USER', enabled: true, note: 'sans place attitrée' },
]

// ---------- Parking d'entreprise ----------

export interface SpotRecord {
  id: string
  number: string
  level: string
  holderId: string | null
}

export const spots: SpotRecord[] = [
  { id: 's-a1', number: 'A-01', level: 'Sous-sol -1', holderId: 'u-hugo' },
  { id: 's-a2', number: 'A-02', level: 'Sous-sol -1', holderId: 'u-ines' },
  { id: 's-a3', number: 'A-03', level: 'Sous-sol -1', holderId: 'u-admin' },
  { id: 's-b1', number: 'B-01', level: 'Sous-sol -2', holderId: null },
  { id: 's-b2', number: 'B-02', level: 'Sous-sol -2', holderId: null },
]

const [d1, d2, d3] = nextWorkingDays(3)

export const releases: { spotId: string; day: string }[] = [
  { spotId: 's-a1', day: d1 },
  { spotId: 's-a1', day: d2 },
  { spotId: 's-a2', day: d3 },
]

export const bookings: { id: string; spotId: string; userId: string; day: string }[] = [
  { id: 'bk-1', spotId: 's-a1', userId: 'u-alice', day: d1 },
  { id: 'bk-2', spotId: 's-b1', userId: 'u-bob', day: d1 },
]
