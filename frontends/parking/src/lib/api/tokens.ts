// Jeton d'accès de la session : en mémoire uniquement, jamais écrit dans le navigateur.
let accessToken: string | null = null

export function getAccessToken(): string | null {
  return accessToken
}

export function setAccessToken(token: string | null): void {
  accessToken = token
}
