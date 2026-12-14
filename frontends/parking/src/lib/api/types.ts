// Types communs de l'API Spring Boot (voir Swagger : http://localhost:8080/swagger-ui.html).

export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
  createdAt: string
  updatedAt: string
}

/** Vue publique minimale d'un utilisateur (listes de choix). */
export interface UserSummary {
  id: string
  displayName: string
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  /** Durée de validité du jeton d'accès, en secondes. */
  expiresIn: number
  user: UserDto
}

/** Format d'erreur unique de l'API (schéma ErrorResponse). */
export interface ApiError {
  timestamp: string
  /** Code HTTP ; 0 si le serveur n'a pas pu être joint. */
  status: number
  /** Code stable à utiliser dans le code (le message peut changer). */
  code: string
  /** Message lisible, en français. */
  message: string
  path: string
  /** Erreurs de validation (400 VALIDATION_ERROR) : champ → message. */
  fields?: Record<string, string>
}

/** Page de résultats (listes paginées). */
export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
