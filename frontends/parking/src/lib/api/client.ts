// Client HTTP de l'application : JSON, jeton Bearer, erreurs au format ErrorResponse.
// Les URL sont relatives (/api/...) : en développement, Vite relaie /api vers le backend (vite.config.ts),
// en production nginx fait de même (nginx.conf). Le navigateur ne fait donc jamais de requête cross-origin.
import { errorFromResponse, networkError } from './errors'
import { getAccessToken } from './tokens'

type Query = Record<string, string | number | undefined>

function withQuery(path: string, query?: Query): string {
  const params = new URLSearchParams()
  Object.entries(query ?? {}).forEach(([k, v]) => v !== undefined && v !== '' && params.set(k, String(v)))
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

async function request<T>(method: string, path: string, body?: unknown, query?: Query): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(withQuery(path, query), { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    throw networkError(path)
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
