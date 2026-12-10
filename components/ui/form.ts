/**
 * FORM STYLES
 * Shared class names for inputs, labels and toggle chips.
 */

import { cn } from "@/lib/utils"

export const labelClass = "mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink"

export const inputClass = cn(
  "w-full min-h-12 rounded-[var(--radius-control)] border border-line bg-surface px-3.5 text-base text-ink",
  "placeholder:text-ink-muted/70 transition-colors duration-150",
  "hover:border-ink/25 focus:border-saffron focus:outline-none focus:ring-2 focus:ring-saffron/25",
  "aria-[invalid=true]:border-danger",
)

export const hintClass = "mt-1 text-sm text-ink-muted"

/** Small pill that toggles a filter or option. */
export function chipClass(active: boolean) {
  return cn(
    "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors duration-150",
    active ? "border-ink bg-ink text-on-ink" : "border-line bg-surface text-ink hover:border-ink/30",
  )
}

export const requiredMark = "text-danger"
