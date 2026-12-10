/**
 * LOGO
 * A ₹ drawn as a mark: ink strokes on a saffron tile. No lightning bolts.
 */

import { cn } from "@/lib/utils"

export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="var(--color-saffron)" />
      <g fill="none" stroke="var(--color-ink)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 9h12" />
        <path d="M10 14h12" />
        <path d="M12 9h3.5a4.5 4.5 0 0 1 0 9H11l9 6" />
      </g>
    </svg>
  )
}

export default function Logo({ showWord = true, onDark = false }: { showWord?: boolean; onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      {showWord && (
        <span className={cn("font-display text-xl font-semibold tracking-tight", onDark ? "text-on-ink" : "text-ink")}>
          Rupee<span className={onDark ? "text-saffron" : "text-saffron-text"}>Mate</span>
        </span>
      )}
    </span>
  )
}
