// Appels bouchonnés : chaque fonction reproduit un endpoint du backend (même route, mêmes DTO,
// mêmes règles métier, même format d'erreur). Aucun appel réseau : tout est en mémoire.
import { users, type MockUser } from './data'

// ---------- types communs ----------

export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

export interface UserSummary {
  id: string
  displayName: string
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: UserDto
}

/** Format d'erreur unique de l'API (§4.5). */
export interface ApiError {
  timestamp: string
  status: number
  code: string
  message: string
  path: string
  fields?: Record<string, string>
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface DemoAccount {
  email: string
  password: string
  displayName: string
  role: Role
  note?: string
}

// ---------- outillage du bouchon ----------

class Failure {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly message: string,
    readonly fields?: Record<string, string>,
  ) {}
}

function fail(status: number, code: string, message: string, fields?: Record<string, string>): never {
  throw new Failure(status, code, message, fields)
}

const notFound = (what: string): never => fail(404, 'NOT_FOUND', `${what} introuvable`)
const forbidden = (message: string): never => fail(403, 'FORBIDDEN', message)
const conflict = (code: string, message: string): never => fail(409, code, message)
const invalid = (field: string, message: string): never =>
  fail(400, 'VALIDATION_ERROR', 'Données invalides', { [field]: message })

/** Délai simulé (200 à 500 ms), copie profonde du résultat, conversion des erreurs au format de l'API. */
async function call<T>(path: string, fn: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, 200 + Math.floor(Math.random() * 300)))
  try {
    const result = fn()
    return result === undefined ? result : (JSON.parse(JSON.stringify(result)) as T)
  } catch (e) {
    if (e instanceof Failure) {
      const error: ApiError = {
        timestamp: new Date().toISOString(),
        status: e.status,
        code: e.code,
        message: e.message,
        path,
        ...(e.fields ? { fields: e.fields } : {}),
      }
      throw error
    }
    throw e
  }
}

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

function paginate<T>(all: T[], page = 0, size = 20): Page<T> {
  const safeSize = Math.max(1, Math.min(size, 100))
  const safePage = Math.max(0, page)
  return {
    content: all.slice(safePage * safeSize, safePage * safeSize + safeSize),
    page: safePage,
    size: safeSize,
    totalElements: all.length,
    totalPages: Math.ceil(all.length / safeSize),
  }
}

const nowIso = () => new Date().toISOString()
const todayIso = () => toIsoDate(new Date())

function toIsoDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00`)
  d.setDate(d.getDate() + days)
  return toIsoDate(d)
}

// ---------- session et utilisateurs ----------

let session: MockUser | null = null

function currentUser(): MockUser {
  if (!session) fail(401, 'UNAUTHORIZED', 'Authentification requise')
  return session as MockUser
}

function requireAdmin(): MockUser {
  const me = currentUser()
  if (me.role !== 'ADMIN') forbidden('Action réservée aux administrateurs')
  return me
}

const isAdmin = (u: MockUser) => u.role === 'ADMIN'

function nameOf(id: string): string {
  return users.find((u) => u.id === id)?.displayName ?? 'Utilisateur supprimé'
}

function summary(id: string): UserSummary {
  return { id, displayName: nameOf(id) }
}

function toUserDto(u: MockUser): UserDto {
  return { id: u.id, email: u.email, displayName: u.displayName, role: u.role, enabled: u.enabled }
}

/** POST /api/auth/login */
function login(email: string, password: string): Promise<TokenResponse> {
  return call('/api/auth/login', () => {
    const user = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password)
    if (!user) fail(401, 'BAD_CREDENTIALS', 'Email ou mot de passe incorrect')
    const u = user as MockUser
    if (!u.enabled) fail(403, 'ACCOUNT_DISABLED', 'Ce compte est désactivé')
    session = u
    return { accessToken: `mock-access-${u.id}`, refreshToken: `mock-refresh-${u.id}`, expiresIn: 900, user: toUserDto(u) }
  })
}

/** GET /api/auth/me */
function me(): Promise<UserDto> {
  return call('/api/auth/me', () => toUserDto(currentUser()))
}

function logout(): void {
  session = null
}

/** Uniquement pour la page Connexion : rappel des identifiants de démonstration. */
function demoAccounts(): DemoAccount[] {
  return users
    .filter((u) => u.enabled)
    .map((u) => ({ email: u.email, password: u.password, displayName: u.displayName, role: u.role, note: u.note }))
}

const authApi = { login, me, logout, demoAccounts }

// Les déclarations ci-dessous peuvent ne pas toutes servir dans chaque application.
void notFound; void forbidden; void conflict; void invalid; void paginate; void nowIso; void todayIso
void addDays; void requireAdmin; void isAdmin; void nameOf; void summary; void uuid

// ======================================================================
// API de l'application
// ======================================================================
import { bookings, releases, spots, type SpotRecord } from './data'

export { nextWorkingDays } from './data'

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
  mine: boolean
}

export interface DayDto {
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
  spot: SpotDto | null
  releases: string[]
  releasesTaken: string[]
  bookings: MyBookingDto[]
}

export interface UsageDto {
  spotId: string
  number: string
  usedDays: number
  workingDays: number
  rate: number
}

const MAX_DAYS_AHEAD = 7

// ---------- règles (identiques à ParkingService) ----------

const isWorkingDay = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`).getDay()
  return d !== 0 && d !== 6
}
const released = (spotId: string, day: string) => releases.some((r) => r.spotId === spotId && r.day === day)
const bookingOf = (spotId: string, day: string) => bookings.find((b) => b.spotId === spotId && b.day === day)
const toSpotDto = (s: SpotRecord): SpotDto => ({ ...s, holderName: s.holderId ? nameOf(s.holderId) : null })

function dayView(day: string): DayDto {
  const me = currentUser()
  const list: SpotDayDto[] = [...spots].sort((a, b) => a.number.localeCompare(b.number)).map((s) => {
    const b = bookingOf(s.id, day)
    let state: SpotState
    let occupant: string | null = null
    if (b) {
      state = 'BOOKED'
      occupant = b.userId
    } else if (s.holderId && !released(s.id, day)) {
      state = 'HOLDER'
      occupant = s.holderId
    } else {
      state = s.holderId ? 'RELEASED' : 'FREE'
    }
    return { spotId: s.id, number: s.number, level: s.level, state, holderId: s.holderId, holderName: s.holderId ? nameOf(s.holderId) : null, occupantId: occupant, occupantName: occupant ? nameOf(occupant) : null, mine: occupant === me.id }
  })
  return { day, workingDay: isWorkingDay(day), freeSpots: list.filter((s) => s.state === 'FREE' || s.state === 'RELEASED').length, spots: list }
}

function meView(): MeDto {
  const me = currentUser()
  const today = todayIso()
  const spot = spots.find((s) => s.holderId === me.id) ?? null
  const rel = spot ? releases.filter((r) => r.spotId === spot.id && r.day >= today).map((r) => r.day).sort() : []
  return {
    spot: spot ? toSpotDto(spot) : null,
    releases: rel,
    releasesTaken: spot ? rel.filter((d) => bookingOf(spot.id, d)) : [],
    bookings: bookings.filter((b) => b.userId === me.id && b.day >= today).sort((a, b) => a.day.localeCompare(b.day)).map((b) => {
      const s = spots.find((x) => x.id === b.spotId) as SpotRecord
      return { id: b.id, day: b.day, spotNumber: s.number, level: s.level }
    }),
  }
}

// ---------- endpoints ----------

/** GET /api/parking/days/{date} */
function day(date: string): Promise<DayDto> {
  return call(`/api/parking/days/${date}`, () => dayView(date))
}

/** GET /api/parking/me */
function mySituation(): Promise<MeDto> {
  return call('/api/parking/me', () => meView())
}

/** POST /api/parking/me/releases — titulaire, jours ouvrés à venir */
function release(dates: string[]): Promise<MeDto> {
  return call('/api/parking/me/releases', () => {
    const user = currentUser()
    const spot = spots.find((s) => s.holderId === user.id) ?? forbidden("Vous n'êtes titulaire d'aucune place")
    const fields: Record<string, string> = {}
    dates.forEach((d, i) => {
      if (d <= todayIso()) fields[`dates[${i}]`] = 'doit être un jour à venir'
      else if (!isWorkingDay(d)) fields[`dates[${i}]`] = 'doit être un jour ouvré'
    })
    if (Object.keys(fields).length) fail(400, 'VALIDATION_ERROR', 'Données invalides', fields)
    dates.forEach((d) => !released(spot.id, d) && releases.push({ spotId: spot.id, day: d }))
    return meView()
  })
}

/** DELETE /api/parking/me/releases/{date} — si personne n'a réservé */
function takeBack(date: string): Promise<MeDto> {
  return call(`/api/parking/me/releases/${date}`, () => {
    const user = currentUser()
    const spot = spots.find((s) => s.holderId === user.id) ?? forbidden("Vous n'êtes titulaire d'aucune place")
    const i = releases.findIndex((r) => r.spotId === spot.id && r.day === date)
    if (i < 0) notFound('Libération')
    if (bookingOf(spot.id, date)) conflict('SPOT_ALREADY_TAKEN', 'Un collègue a déjà réservé votre place ce jour-là')
    releases.splice(i, 1)
    return meView()
  })
}

/** POST /api/parking/days/{date}/bookings — une place par jour, 7 jours à l'avance au plus */
function book(date: string, spotId?: string): Promise<MyBookingDto> {
  return call(`/api/parking/days/${date}/bookings`, () => {
    const user = currentUser()
    if (date < todayIso()) invalid('day', 'ne doit pas être dans le passé')
    if (!isWorkingDay(date)) invalid('day', 'doit être un jour ouvré')
    const limit = new Date()
    limit.setDate(limit.getDate() + MAX_DAYS_AHEAD)
    if (date > toIsoDate(limit)) conflict('BOOKING_TOO_EARLY', `Réservation au plus ${MAX_DAYS_AHEAD} jours à l'avance`)
    if (bookings.some((b) => b.userId === user.id && b.day === date)) conflict('ALREADY_BOOKED_TODAY', 'Vous avez déjà une place ce jour-là')
    const own = spots.find((s) => s.holderId === user.id)
    if (own && !released(own.id, date)) conflict('HOLDER_HAS_SPOT', 'Vous avez déjà votre propre place ce jour-là')
    const free = dayView(date).spots.filter((s) => s.state === 'FREE' || s.state === 'RELEASED')
    const chosen = spotId ? free.find((s) => s.spotId === spotId) : free[0]
    if (!chosen) {
      if (spotId && !spots.some((s) => s.id === spotId)) notFound('Place')
      conflict('SPOT_ALREADY_TAKEN', spotId ? "Cette place n'est pas libre ce jour-là" : 'Plus aucune place libre ce jour-là')
    }
    const c = chosen as SpotDayDto
    const b = { id: uuid(), spotId: c.spotId, userId: user.id, day: date }
    bookings.push(b)
    return { id: b.id, day: date, spotNumber: c.number, level: c.level }
  })
}

/** DELETE /api/parking/days/{date}/bookings/me */
function cancel(date: string): Promise<void> {
  return call(`/api/parking/days/${date}/bookings/me`, () => {
    const user = currentUser()
    const i = bookings.findIndex((b) => b.userId === user.id && b.day === date)
    if (i < 0) notFound('Réservation')
    bookings.splice(i, 1)
  })
}

/** GET /api/parking/spots — ADMIN */
function listSpots(): Promise<SpotDto[]> {
  return call('/api/parking/spots', () => {
    requireAdmin()
    return [...spots].sort((a, b) => a.number.localeCompare(b.number)).map(toSpotDto)
  })
}

/** POST /api/parking/spots — ADMIN */
function createSpot(number: string, level: string): Promise<SpotDto> {
  return call('/api/parking/spots', () => {
    requireAdmin()
    if (!/^[A-Za-z0-9-]{1,10}$/.test(number)) invalid('number', 'doit respecter le format "[A-Za-z0-9-]{1,10}"')
    if (!level.trim()) invalid('level', 'ne doit pas être vide')
    if (spots.some((s) => s.number.toLowerCase() === number.toLowerCase())) conflict('SPOT_EXISTS', 'Ce numéro de place existe déjà')
    const s: SpotRecord = { id: uuid(), number: number.toUpperCase(), level: level.trim(), holderId: null }
    spots.push(s)
    return toSpotDto(s)
  })
}

/** PUT /api/parking/spots/{id}/holder — ADMIN, une place par titulaire */
function setHolder(id: string, holderId: string | null): Promise<SpotDto> {
  return call(`/api/parking/spots/${id}/holder`, () => {
    requireAdmin()
    const s = spots.find((x) => x.id === id) ?? notFound('Place')
    const other = holderId ? spots.find((x) => x.holderId === holderId && x.id !== id) : undefined
    if (other) conflict('HOLDER_ALREADY_HAS_SPOT', `Cette personne est déjà titulaire de la place ${other.number}`)
    s.holderId = holderId
    const today = todayIso()
    for (let i = releases.length - 1; i >= 0; i--) if (releases[i].spotId === id && releases[i].day >= today && !bookingOf(id, releases[i].day)) releases.splice(i, 1)
    return toSpotDto(s)
  })
}

/** GET /api/parking/admin/usage?month= — ADMIN */
function usage(month: string): Promise<UsageDto[]> {
  return call('/api/parking/admin/usage', () => {
    requireAdmin()
    const [y, m] = month.split('-').map(Number)
    const days: string[] = []
    for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) {
      const iso = `${month}-${String(d).padStart(2, '0')}`
      if (isWorkingDay(iso)) days.push(iso)
    }
    return [...spots].sort((a, b) => a.number.localeCompare(b.number)).map((s) => {
      const used = days.filter((d) => bookingOf(s.id, d) || (s.holderId && !released(s.id, d))).length
      return { spotId: s.id, number: s.number, usedDays: used, workingDays: days.length, rate: days.length ? Math.round((used * 100) / days.length) : 0 }
    })
  })
}

/** GET /api/parking/candidates */
function candidates(): Promise<UserSummary[]> {
  return call('/api/parking/candidates', () => users.filter((u) => u.enabled).map((u) => summary(u.id)))
}

export const mockApi = { ...authApi, day, mySituation, release, takeBack, book, cancel, listSpots, createSpot, setHolder, usage, candidates }
