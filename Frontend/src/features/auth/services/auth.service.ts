import { apiClient } from '@/services/axios'
import { API_ROUTES } from '@/constants/api'
import type { AuthTokens, LoginCredentials, User } from '../types/auth.types'

export const authService = {
  async login(credentials: LoginCredentials): Promise<{ user: User; tokens: AuthTokens }> {
    const { data } = await apiClient.post<{ user: User; tokens: AuthTokens }>(
      API_ROUTES.AUTH_LOGIN,
      credentials,
    )
    return data
  },

  async logout(refreshToken: string | null): Promise<void> {
    // Best-effort: the client clears its own session regardless of
    // whether this call succeeds, so failures here are swallowed by
    // the caller rather than blocking logout.
    await apiClient.post(API_ROUTES.AUTH_LOGOUT, { refreshToken })
  },

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    const { data } = await apiClient.post<AuthTokens>(API_ROUTES.AUTH_REFRESH, { refreshToken })
    return data
  },

  async getCurrentUser(): Promise<User> {
    const { data } = await apiClient.get<User>(API_ROUTES.AUTH_ME)
    return data
  },
}
