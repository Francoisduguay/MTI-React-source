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
