/**
 * Starts the MSW mock backend in development. Controlled by
 * VITE_ENABLE_MOCKS so it's a single flag to flip once a real backend
 * is available (defaults to "on" in dev, and is always skipped in
 * production builds).
 */
export async function enableMocking(): Promise<void> {
  const shouldMock =
    import.meta.env.DEV && import.meta.env.VITE_ENABLE_MOCKS !== 'false'

  if (!shouldMock) return

  const { worker } = await import('./browser')
  await worker.start({ onUnhandledRequest: 'bypass' })
}
