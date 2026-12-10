/**
 * METER
 * Budget progress bar. Colour follows budget status; the label is for screen readers.
 */

import { meterPercent, type BudgetStatus } from "@/lib/expenses"
import { cn } from "@/lib/utils"
import { STATUS_STYLES } from "./status"

export default function Meter({
  value,
  status,
  label,
  className,
}: {
  /** Share used, 0..1 (may exceed 1 when over). */
  value: number
  status: BudgetStatus
  label: string
  className?: string
}) {
  const pct = meterPercent(value)
  return (
    <div
      className={cn("h-2 overflow-hidden rounded-full bg-sunken", className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-300", STATUS_STYLES[status].bar)} style={{ width: `${pct}%` }} />
    </div>
  )
}
