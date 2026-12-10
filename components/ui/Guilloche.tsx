/**
 * GUILLOCHE
 * The fine interlaced line-work printed on banknotes, drawn as SVG.
 * Used only on the dashboard's main card and the home hero. Decorative.
 */

const W = 480
const H = 240

// Interlaced sine bands with slowly drifting phase and amplitude.
function band(i: number): string {
  const amp = 28 + i * 3
  const phase = i * 0.42
  const mid = H / 2
  const pts: string[] = []
  for (let x = 0; x <= W; x += 6) {
    const t = (x / W) * Math.PI * 4
    const y = mid + Math.sin(t + phase) * amp * Math.cos(t / 4 - phase / 2)
    pts.push(`${x},${y.toFixed(1)}`)
  }
  return `M${pts.join(" L")}`
}

const PATHS = Array.from({ length: 14 }, (_, i) => band(i))

export default function Guilloche({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeWidth="0.8">
        {PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
        {PATHS.map((d, i) => (
          <path key={`m${i}`} d={d} transform={`translate(0 ${H}) scale(1 -1)`} />
        ))}
      </g>
    </svg>
  )
}
