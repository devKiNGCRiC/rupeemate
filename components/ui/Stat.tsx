/**
 * STAT
 * A labelled number. Numbers use tabular figures and wrap rather than overflow.
 */

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

const VALUE_SIZE = {
  md: "text-2xl sm:text-3xl",
  xl: "text-4xl sm:text-5xl",
}

export default function Stat({
  label,
  value,
  hint,
  size = "md",
  className,
}: {
  label: string
  value: string
  hint?: ReactNode
  size?: keyof typeof VALUE_SIZE
  className?: string
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-sm font-medium text-ink-muted">{label}</p>
      <p className={cn("num mt-1 break-words leading-tight text-ink", VALUE_SIZE[size])}>{value}</p>
      {hint && <div className="mt-2 text-sm text-ink-muted">{hint}</div>}
    </div>
  )
}
