"use client"

/**
 * BUDGET SUMMARY
 * This month's spend against the monthly limit, shown in the sidebar and the
 * mobile More sheet.
 */

import Link from "next/link"
import { useAppData } from "@/components/AppDataProvider"
import { budgetStatus, budgetUsage, dashboardStats, formatINR } from "@/lib/expenses"
import { cn } from "@/lib/utils"
import Meter from "@/components/ui/Meter"
import { STATUS_STYLES } from "@/components/ui/status"

export default function BudgetSummary({ onDark = false, onNavigate }: { onDark?: boolean; onNavigate?: () => void }) {
  const { ready, expenses, budget } = useAppData()
  const spent = ready ? dashboardStats(expenses).thisMonth : 0
  const usage = budgetUsage(spent, budget.monthly)
  const status = budgetStatus(spent, budget.monthly)
  const muted = onDark ? "text-on-ink-muted" : "text-ink-muted"
  const strong = onDark ? "text-on-ink" : "text-ink"

  return (
    <div className={cn("rounded-[var(--radius-card)] border p-4", onDark ? "border-white/10 bg-white/5" : "border-line bg-surface")}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className={cn("text-sm font-semibold", strong)}>This month&apos;s budget</p>
        {usage !== null && (
          <span className={cn("num text-sm", onDark ? (status === "ok" ? "text-good-on-ink" : status === "near" ? "text-warn-on-ink" : status === "over" ? "text-danger-on-ink" : muted) : STATUS_STYLES[status].text)}>
            {Math.round(usage * 100)}%
          </span>
        )}
      </div>
      {!ready ? (
        // Neutral until storage is read, so a saved budget never flashes "not set"
        <p className={cn("text-sm", muted)} aria-busy="true">Loading…</p>
      ) : usage !== null ? (
        <>
          <Meter value={usage} status={status} label="Monthly budget used" className={onDark ? "bg-white/10" : undefined} />
          <p className={cn("mt-2 text-sm", muted)}>
            <span className={cn("num", strong)}>{formatINR(spent)}</span> of {formatINR(budget.monthly)} spent
          </p>
        </>
      ) : (
        <p className={cn("text-sm", muted)}>
          No budget set yet.{" "}
          <Link href="/budget" onClick={onNavigate} className={cn("font-semibold underline underline-offset-2", onDark ? "text-on-ink" : "text-saffron-text")}>
            Set one
          </Link>
        </p>
      )}
    </div>
  )
}
