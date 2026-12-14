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
