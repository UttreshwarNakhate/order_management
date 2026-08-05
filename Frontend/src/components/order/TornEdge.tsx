interface TornEdgeProps {
  className?: string
  /** Fill color of the ticket paper itself. */
  fill?: string
}

/**
 * A literal die-cut zigzag, like a kitchen ticket torn off a printer
 * roll. Built as a repeating SVG polygon (rather than a CSS mask hack)
 * so it renders identically across browsers: the polygon traces the
 * zigzag top edge, then closes across the bottom, so the paper color
 * fills everything below the tear and the page background shows
 * through the notches above it.
 */
export function TornEdge({ className, fill = 'var(--color-paper)' }: TornEdgeProps) {
  const teeth = 24
  const toothWidth = 100 / teeth
  const zigzagPoints: string[] = []

  for (let i = 0; i <= teeth; i++) {
    const x = i * toothWidth
    const y = i % 2 === 0 ? 6 : 0
    zigzagPoints.push(`${x},${y}`)
  }

  const polygon = [...zigzagPoints, '100,6', '0,6'].join(' ')

  return (
    <svg
      viewBox="0 0 100 6"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <polygon points={polygon} fill={fill} />
    </svg>
  )
}
