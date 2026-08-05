const UNIT_TO_MS: Record<string, number> = {
  s: 1000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
  w: 604_800_000,
  y: 31_536_000_000,
}

/** Parses a duration string like "7d" / "15m" (as validated in config/env.ts) into milliseconds. */
export function parseDurationMs(duration: string): number {
  const match = /^(\d+)(s|m|h|d|w|y)$/.exec(duration)
  if (!match || !match[1] || !match[2]) {
    throw new Error(`Invalid duration string: ${duration}`)
  }
  return Number(match[1]) * UNIT_TO_MS[match[2]]!
}
