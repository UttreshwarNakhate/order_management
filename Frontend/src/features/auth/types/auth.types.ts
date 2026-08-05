/** Role-ready from day one so RBAC can be layered on without touching this shape. */
export type Role = 'customer' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  roles: Role[]
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface LoginCredentials {
  email: string
  password: string
}
