/**
 * Centralized query key factory so cache keys never drift between the
 * hook that reads a query and the mutation that invalidates it.
 */
export const QUERY_KEYS = {
  menu: ['menu'] as const,
  order: (id: string) => ['order', id] as const,
}
