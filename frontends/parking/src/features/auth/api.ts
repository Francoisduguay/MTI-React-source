// Endpoints /api/auth (tag « Auth » dans Swagger).
import { http } from '@/lib/api/client'
import type { TokenResponse, UserDto } from '@/lib/api/types'

export const authApi = {
  /** POST /api/auth/login — 401 BAD_CREDENTIALS, 403 ACCOUNT_DISABLED. */
  login: (email: string, password: string) => http.post<TokenResponse>('/api/auth/login', { email, password }),
  /** GET /api/auth/me */
  me: () => http.get<UserDto>('/api/auth/me'),
}
