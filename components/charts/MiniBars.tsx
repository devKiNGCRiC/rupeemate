/**
 * MINI BARS
 * A tiny bar chart (e.g. spend per day for 30 days). Decorative summary: the
 * exact figure is always written next to it, the label describes the trend.
 */

export default function MiniBars({
  values,
  highlightLast = false,
  label,
  className = "",
}: {
  values: number[]
  highlightLast?: boolean
  label: string
  className?: string
}) {
  const max = Math.max(...values, 1)
  const n = values.length
  const gap = 2
  const w = 100 / n
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={label} className={`h-12 w-full ${className}`}>
      {values.map((v, i) => {
        const h = v === 0 ? 1 : Math.max(2, (v / max) * 40)
        const last = highlightLast && i === n - 1
        return (
          <rect
            key={i}
            x={i * w + gap / 4}
            y={40 - h}
            width={Math.max(0.5, w - gap / 2)}
            height={h}
            rx={0.6}
            fill={last ? "var(--color-saffron)" : "var(--color-ink)"}
            opacity={last ? 1 : v === 0 ? 0.12 : 0.28}
          />
        )
      })}
    </svg>
  )
}
