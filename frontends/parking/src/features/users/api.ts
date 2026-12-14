// Endpoints /api/users/** (tag « Users » dans Swagger) — ADMIN uniquement.
import { http } from '@/lib/api/client'
import type { Page, Role, UserDto } from '@/lib/api/types'

export interface CreateUserRequest {
  email: string
  /** 8 à 100 caractères. */
  password: string
  displayName: string
  role: Role
}

export interface UpdateUserRequest {
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

const enc = encodeURIComponent

export const usersApi = {
  /** Page d'utilisateurs triés par nom ; `search` filtre sur l'email ou le nom. */
  list: (params: { page: number; size: number; search?: string }) => http.get<Page<UserDto>>('/api/users', params),
  /** 409 EMAIL_ALREADY_USED. */
  create: (req: CreateUserRequest) => http.post<UserDto>('/api/users', req),
  /** 409 LAST_ADMIN_REQUIRED (dernier admin actif), EMAIL_ALREADY_USED. */
  update: (userId: string, req: UpdateUserRequest) => http.put<UserDto>(`/api/users/${enc(userId)}`, req),
  /** 409 LAST_ADMIN_REQUIRED. Côté parking, sa place est libérée et ses réservations supprimées. */
  delete: (userId: string) => http.delete(`/api/users/${enc(userId)}`),
}
