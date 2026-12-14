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
