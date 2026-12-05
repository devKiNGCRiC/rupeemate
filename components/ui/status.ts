/**
 * STATUS COLOURS
 * Colour in RupeeMate means something: green = within budget, amber = close
 * to the limit, red = over. Nothing else uses these three colours, so a user
 * can read a budget at a glance. Brand/interactive elements use cyan.
 */

import type { BudgetStatus } from "@/lib/expenses"

export const STATUS_STYLES: Record<BudgetStatus, { text: string; bar: string; label: string }> = {
  none: { text: "text-cyan-100/70", bar: "bg-cyan-400", label: "No limit" },
  unused: { text: "text-cyan-100/70", bar: "bg-emerald-400", label: "Nothing spent yet" },
  ok: { text: "text-emerald-400", bar: "bg-emerald-400", label: "On track" },
  near: { text: "text-amber-400", bar: "bg-amber-400", label: "Close to limit" },
  over: { text: "text-rose-400", bar: "bg-rose-500", label: "Over budget" },
}
