/**
 * STATUS COLOURS
 * Colour in RupeeMate means something: India green = within budget, haldi =
 * close to the limit, sindoor red = over. Nothing else uses these colours.
 * Brand and action use saffron and ink.
 */

import type { BudgetStatus } from "@/lib/expenses"

export const STATUS_STYLES: Record<BudgetStatus, { text: string; bar: string; dot: string; label: string }> = {
  none: { text: "text-ink-muted", bar: "bg-ink", dot: "bg-ink-muted", label: "No limit" },
  unused: { text: "text-ink-muted", bar: "bg-good", dot: "bg-ink-muted", label: "Nothing spent yet" },
  ok: { text: "text-good", bar: "bg-good", dot: "bg-good", label: "On track" },
  near: { text: "text-warn-text", bar: "bg-warn", dot: "bg-warn", label: "Close to limit" },
  over: { text: "text-danger", bar: "bg-danger", dot: "bg-danger", label: "Over budget" },
}
