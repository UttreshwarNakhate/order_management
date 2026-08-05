import type { Request, Response } from 'express'
import type { AuthService } from './auth.service.js'
import type { LoginInput, RegisterInput } from './auth.schema.js'
import { REFRESH_TOKEN_COOKIE, clearRefreshTokenCookieOptions, refreshTokenCookieOptions } from './auth.cookies.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { successResponse } from '../../utils/formatResponse.js'
import { AuthenticationError } from '../../shared/errors/index.js'

function getSignedRefreshToken(req: Request): string | undefined {
  const value: unknown = req.signedCookies[REFRESH_TOKEN_COOKIE]
  return typeof value === 'string' ? value : undefined
}

function requireAuthenticatedUser(req: Request): NonNullable<Request['user']> {
  if (!req.user) {
    throw new AuthenticationError('Authentication required')
  }
  return req.user
}

export function createAuthController(authService: AuthService) {
  const register = asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as RegisterInput
    const { user, tokens } = await authService.register(body)
    res.cookie(REFRESH_TOKEN_COOKIE, tokens.refreshToken, refreshTokenCookieOptions())
    res
      .status(201)
      .json(successResponse('Account created successfully', { user, accessToken: tokens.accessToken }))
  })

  const login = asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as LoginInput
    const { user, tokens } = await authService.login(body)
    res.cookie(REFRESH_TOKEN_COOKIE, tokens.refreshToken, refreshTokenCookieOptions())
    res.json(successResponse('Logged in successfully', { user, accessToken: tokens.accessToken }))
  })

  const refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const rawToken = getSignedRefreshToken(req)
    if (!rawToken) {
      throw new AuthenticationError('No refresh token provided')
    }

    const tokens = await authService.refresh(rawToken)
    res.cookie(REFRESH_TOKEN_COOKIE, tokens.refreshToken, refreshTokenCookieOptions())
    res.json(successResponse('Token refreshed successfully', { accessToken: tokens.accessToken }))
  })

  const logout = asyncHandler(async (req: Request, res: Response) => {
    const rawToken = getSignedRefreshToken(req)
    if (rawToken) {
      await authService.logout(rawToken)
    }
    res.clearCookie(REFRESH_TOKEN_COOKIE, clearRefreshTokenCookieOptions())
    res.json(successResponse('Logged out successfully', null))
  })

  const logoutAllDevices = asyncHandler(async (req: Request, res: Response) => {
    const user = requireAuthenticatedUser(req)
    await authService.logoutAllDevices(user.sub)
    res.clearCookie(REFRESH_TOKEN_COOKIE, clearRefreshTokenCookieOptions())
    res.json(successResponse('Logged out from all devices', null))
  })

  const profile = asyncHandler(async (req: Request, res: Response) => {
    const user = requireAuthenticatedUser(req)
    const profileData = await authService.getProfile(user.sub)
    res.json(successResponse('Profile retrieved successfully', profileData))
  })

  return { register, login, refreshToken, logout, logoutAllDevices, profile }
}
