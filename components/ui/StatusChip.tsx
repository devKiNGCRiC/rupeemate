/**
 * STATUS CHIP
 * Budget status as a dot plus words, never colour alone.
 */

import type { BudgetStatus } from "@/lib/expenses"
import { cn } from "@/lib/utils"
import { STATUS_STYLES } from "./status"

export default function StatusChip({ status, className }: { status: BudgetStatus; className?: string }) {
  const s = STATUS_STYLES[status]
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-0.5 text-sm font-medium", s.text, className)}>
      <span className={cn("size-2 rounded-full", s.dot)} aria-hidden="true" />
      {s.label}
    </span>
  )
}
