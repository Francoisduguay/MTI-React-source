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
