import { createContext, useContext, useState, type ReactNode } from 'react'
import { mockApi, type UserDto } from '@/mocks/api'

interface AuthContextValue {
  user: UserDto | null
  login: (user: UserDto) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  login: () => undefined,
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
    login: setUser,
    logout: () => {
      mockApi.logout()
      setUser(null)
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}