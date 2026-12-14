import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Loader } from '@/components/ui'
import { refreshSession, setSessionExpiredHandler } from '@/lib/api/client'
import { clearTokens, getRefreshToken, saveTokens } from '@/lib/api/tokens'
import type { UserDto } from '@/lib/api/types'
import { authApi } from './api'

interface AuthContextValue {
  /** Utilisateur connecté, null sinon. */
  user: UserDto | null
  /** Vrai si l'utilisateur a été déconnecté parce que sa session n'a pas pu être renouvelée. */
  sessionExpired: boolean
  /** Connexion ; lève une ApiError (401 BAD_CREDENTIALS, 403 ACCOUNT_DISABLED…). */
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  sessionExpired: false,
  login: async () => undefined,
  logout: () => undefined,
})

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}

export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée, pas de user connecté')
  return user
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)
  const [sessionExpired, setSessionExpired] = useState(false)
  // Au chargement, une session peut être restaurée à partir du jeton de rafraîchissement.
  const [restoring, setRestoring] = useState(() => getRefreshToken() !== null)

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null)
      setSessionExpired(true)
    })
    if (!getRefreshToken()) return
    refreshSession()
      .then((tokens) => setUser(tokens?.user ?? null))
      .catch(() => setUser(null)) // serveur injoignable : retour à la connexion, le jeton est conservé
      .finally(() => setRestoring(false))
  }, [])

  const value: AuthContextValue = {
    user,
    sessionExpired,
    login: async (email, password) => {
      const tokens = await authApi.login(email, password)
      saveTokens(tokens)
      setSessionExpired(false)
      setUser(tokens.user)
    },
    logout: () => {
      clearTokens()
      setSessionExpired(false)
      setUser(null)
    },
  }

  if (restoring) return <Loader label="Restauration de la session…" />
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
