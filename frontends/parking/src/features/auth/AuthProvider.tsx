import { createContext, useContext, useState, type ReactNode } from 'react'
import { setAccessToken } from '@/lib/api/tokens'
import type { UserDto } from '@/lib/api/types'
import { authApi } from './api'

interface AuthContextValue {
  /** Utilisateur connecté, null sinon. */
  user: UserDto | null
  /** Connexion ; lève une ApiError (401 BAD_CREDENTIALS, 403 ACCOUNT_DISABLED…). */
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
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
  const value: AuthContextValue = {
    user,
    login: async (email, password) => {
      const res = await authApi.login(email, password)
      setAccessToken(res.accessToken)
      setUser(res.user)
    },
    logout: () => {
      setAccessToken(null)
      setUser(null)
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
