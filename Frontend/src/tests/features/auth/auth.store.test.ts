import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from '@/features/auth/store/auth.store'
import type { Role } from '@/features/auth/types/auth.types'

const USER = {
  id: 'usr_demo',
  name: 'Jordan Lee',
  email: 'demo@example.com',
  roles: ['customer'] as Role[],
}
const TOKENS = { accessToken: 'at_1', refreshToken: 'rt_1' }

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, status: 'idle' })
  })

  it('starts unauthenticated with idle status', () => {
    const state = useAuthStore.getState()
    expect(state.user).toBeNull()
    expect(state.status).toBe('idle')
  })

  it('setSession stores the user and both tokens, marking status authenticated', () => {
    useAuthStore.getState().setSession(USER, TOKENS)
    const state = useAuthStore.getState()
    expect(state.user).toEqual(USER)
    expect(state.accessToken).toBe('at_1')
    expect(state.refreshToken).toBe('rt_1')
    expect(state.status).toBe('authenticated')
  })

  it('updateTokens rotates both tokens without touching user or status', () => {
    useAuthStore.getState().setSession(USER, TOKENS)
    useAuthStore.getState().updateTokens({ accessToken: 'at_2', refreshToken: 'rt_2' })
    const state = useAuthStore.getState()
    expect(state.accessToken).toBe('at_2')
    expect(state.refreshToken).toBe('rt_2')
    expect(state.user).toEqual(USER)
    expect(state.status).toBe('authenticated')
  })

  it('clearSession wipes the user and both tokens, marking status unauthenticated', () => {
    useAuthStore.getState().setSession(USER, TOKENS)
    useAuthStore.getState().clearSession()
    const state = useAuthStore.getState()
    expect(state.user).toBeNull()
    expect(state.accessToken).toBeNull()
    expect(state.refreshToken).toBeNull()
    expect(state.status).toBe('unauthenticated')
  })

  it('only persists user and refreshToken, never the access token', () => {
    useAuthStore.getState().setSession(USER, TOKENS)
    // @ts-expect-error - accessing the internal persist options for this one test
    const persisted = useAuthStore.persist.getOptions().partialize(useAuthStore.getState())
    expect(persisted).toEqual({ user: USER, refreshToken: 'rt_1' })
    expect(persisted).not.toHaveProperty('accessToken')
  })
})
