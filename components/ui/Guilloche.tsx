/**
 * GUILLOCHE
 * The fine interlaced line-work printed on banknotes, drawn as SVG.
 * Used only on the dashboard's main card and the home hero. Decorative.
 */

const W = 480
const H = 240

// Two woven bands of phase-shifted sine waves, the classic banknote border.
function wave(i: number, mid: number, amp: number): string {
  const phase = (i / 12) * Math.PI
  const pts: string[] = []
  for (let x = 0; x <= W; x += 4) {
    const t = (x / W) * Math.PI * 6
    const y = mid + Math.sin(t + phase) * amp + Math.sin(t * 2 - phase) * (amp / 4)
    pts.push(`${x},${y.toFixed(1)}`)
  }
  return `M${pts.join(" L")}`
}

const PATHS = [
  ...Array.from({ length: 12 }, (_, i) => wave(i, H * 0.3, 26)),
  ...Array.from({ length: 12 }, (_, i) => wave(i, H * 0.72, 18)),
]

export default function Guilloche({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeWidth="0.7">
        {PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  )
}
