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
