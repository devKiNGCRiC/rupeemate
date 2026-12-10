/**
 * BUDGET PAGE
 * Set a monthly limit (overall and per category) and track this month's spend
 * against it. Limits are saved in this browser next to your expenses.
 */

"use client"

import { useState } from "react"
import { FloppyDiskIcon, TrashIcon, WarningCircleIcon } from "@phosphor-icons/react/ssr"
import CategoryIcon from "@/components/ui/CategoryIcon"
import Button from "@/components/ui/Button"
import Card, { CardTitle } from "@/components/ui/Card"
import Guilloche from "@/components/ui/Guilloche"
import Meter from "@/components/ui/Meter"
import StatusChip from "@/components/ui/StatusChip"
import { inputClass, labelClass } from "@/components/ui/form"
import { cn } from "@/lib/utils"
import { useAppData } from "@/components/AppDataProvider"
import PageShell from "@/components/PageShell"
import Toast, { type ToastType } from "@/components/Toast"
import {
  CATEGORIES,
  MAX_AMOUNT,
  budgetStatus,
  budgetUsage,
  categoryTotals,
  dailyAllowance,
  dashboardStats,
  formatINR,
  type Budget,
} from "@/lib/expenses"

export default function BudgetPage() {
  const { ready } = useAppData()

  return (
    <PageShell title="Budget" description="Set monthly limits and see how you are tracking this month">
      {ready ? (
        <BudgetContent />
      ) : (
        <p className="py-12 text-center text-ink-muted" role="status">Loading your budget…</p>
      )}
    </PageShell>
  )
}

/** One budget line: label, status, bar and the numbers under it. */
function BudgetLine({ label, spent, limit, large = false }: { label: string; spent: number; limit: number; large?: boolean }) {
  const status = budgetStatus(spent, limit)
  const usage = budgetUsage(spent, limit) ?? 0
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className={cn("inline-flex items-center gap-2 font-semibold text-ink", large ? "text-lg" : "text-base")}>
          {!large && <CategoryIcon category={label} size="sm" />}
          {label}
        </span>
        <StatusChip status={status} />
      </div>
      <Meter value={usage} status={status} label={`${label} budget used`} className={large ? "h-3" : undefined} />
      <p className="mt-1.5 text-sm text-ink-muted">
        <span className="num text-ink">{formatINR(spent)}</span> of {formatINR(limit)}
        {status === "over" ? <span className="font-medium text-danger">, {formatINR(spent - limit)} over</span> : `, ${formatINR(limit - spent)} left`}
      </p>
    </div>
  )
}

function BudgetContent() {
  const { expenses, budget, saveBudget, clearBudget } = useAppData()

  const thisMonth = dashboardStats(expenses)
  const spentByCategory = new Map(categoryTotals(thisMonth.thisMonthExpenses).map((c) => [c.name, c.amount]))

  // Form fields start from the saved budget (this component only mounts once data is loaded)
  const [monthly, setMonthly] = useState(budget.monthly ? String(budget.monthly) : "")
  const [limits, setLimits] = useState<Record<string, string>>(() =>
    Object.fromEntries(CATEGORIES.map((c) => [c.name, budget.categories[c.name] ? String(budget.categories[c.name]) : ""])),
  )
  const [error, setError] = useState("")
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null)

  const parseLimit = (text: string): number | null => {
    if (!text.trim()) return 0
    const n = Number(text)
    if (!Number.isFinite(n) || n < 0 || n > MAX_AMOUNT) return null
    return Math.round(n * 100) / 100
  }

  const onlyNumber = (value: string) => value === "" || /^\d*\.?\d{0,2}$/.test(value)

  const handleSave = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    const monthlyValue = parseLimit(monthly)
    if (monthlyValue === null) {
      setError("Monthly budget must be a valid amount")
      return
    }
    const categories: Record<string, number> = {}
    for (const cat of CATEGORIES) {
      const value = parseLimit(limits[cat.name])
      if (value === null) {
        setError(`${cat.name} limit must be a valid amount`)
        return
      }
      if (value > 0) categories[cat.name] = value
    }
    setError("")
    const next: Budget = { monthly: monthlyValue, categories }
    const saved = saveBudget(next)
    setToast(
      saved
        ? { message: "Budget saved", type: "success" }
        : { message: "Saved for this session only. Your browser blocked storage.", type: "error" },
    )
  }

  const handleClear = () => {
    clearBudget()
    setMonthly("")
    setLimits(Object.fromEntries(CATEGORIES.map((c) => [c.name, ""])))
    setError("")
    setToast({ message: "Budget cleared", type: "info" })
  }

  const overall = budgetUsage(thisMonth.thisMonth, budget.monthly)
  const allowance = dailyAllowance(thisMonth.thisMonth, budget.monthly)
  const limitedCategories = CATEGORIES.filter((c) => (budget.categories[c.name] ?? 0) > 0)
  const categorySum = Object.values(budget.categories).reduce((a, b) => a + b, 0)

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {allowance && (
            <Card className="relative overflow-hidden" padded={false}>
              <Guilloche className="pointer-events-none absolute inset-y-0 right-0 h-full w-2/3 text-ink opacity-[0.08] [mask-image:linear-gradient(to_left,black_30%,transparent)]" />
              <div className="relative p-6">
                <p className="text-sm font-medium text-ink-muted">You can spend</p>
                <p className="num mt-1 text-5xl text-ink">
                  {formatINR(Math.floor(allowance.perDay))}
                  <span className="text-xl font-medium text-ink-muted"> a day</span>
                </p>
                <p className="mt-2 text-ink-muted">
                  for the {allowance.daysLeft} {allowance.daysLeft === 1 ? "day" : "days"} left this month, today included
                </p>
              </div>
            </Card>
          )}

          <Card as="section" aria-labelledby="progress-heading">
            <CardTitle id="progress-heading">This month</CardTitle>
            {overall === null && limitedCategories.length === 0 ? (
              <p className="leading-relaxed text-ink-muted">
                You have not set a budget yet. Enter a monthly limit (and optionally limits per category) and your progress will show up here.
                So far this month you have spent <span className="num text-ink">{formatINR(thisMonth.thisMonth)}</span>.
              </p>
            ) : (
              <div className="space-y-6">
                {overall !== null && <BudgetLine label="Overall" spent={thisMonth.thisMonth} limit={budget.monthly} large />}
                {limitedCategories.length > 0 && (
                  <div className="space-y-5 border-t border-line pt-5">
                    {limitedCategories.map((cat) => (
                      <BudgetLine key={cat.name} label={cat.name} spent={spentByCategory.get(cat.name) ?? 0} limit={budget.categories[cat.name]} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>

        <Card as="section" aria-labelledby="edit-heading">
          <CardTitle id="edit-heading">Set limits</CardTitle>

          <form onSubmit={handleSave} className="space-y-5" noValidate>
            {error && (
              <div role="alert" className="flex items-center gap-2 rounded-[var(--radius-control)] border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
                <WarningCircleIcon size={18} weight="fill" aria-hidden="true" />
                {error}
              </div>
            )}

            <div>
              <label htmlFor="budget-monthly" className={labelClass}>Monthly budget</label>
              <div className="relative">
                <span className="num pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-ink-muted" aria-hidden="true">₹</span>
                <input
                  id="budget-monthly"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={monthly}
                  onChange={(e) => {
                    if (onlyNumber(e.target.value)) setMonthly(e.target.value)
                  }}
                  placeholder="e.g. 20000"
                  className={cn(inputClass, "num min-h-14 pl-9 text-xl")}
                />
              </div>
            </div>

            <fieldset>
              <legend className={labelClass}>Category limits (optional)</legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CATEGORIES.map((cat) => (
                  <div key={cat.name}>
                    <label htmlFor={`budget-${cat.name}`} className="mb-1 flex items-center gap-2 text-sm text-ink">
                      <CategoryIcon category={cat.name} size="sm" />
                      {cat.name}
                    </label>
                    <div className="relative">
                      <span className="num pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true">₹</span>
                      <input
                        id={`budget-${cat.name}`}
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={limits[cat.name]}
                        onChange={(e) => {
                          const value = e.target.value
                          if (onlyNumber(value)) setLimits((prev) => ({ ...prev, [cat.name]: value }))
                        }}
                        placeholder="No limit"
                        className={cn(inputClass, "num pl-8")}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </fieldset>

            {budget.monthly > 0 && categorySum > budget.monthly && (
              <p className="text-sm text-warn-text">
                Your category limits add up to {formatINR(categorySum)}, which is more than your monthly budget of {formatINR(budget.monthly)}.
              </p>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="submit" size="lg" className="flex-1">
                <FloppyDiskIcon size={20} aria-hidden="true" />
                Save budget
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={handleClear}
                disabled={budget.monthly === 0 && limitedCategories.length === 0}
                className="text-danger hover:border-danger/40"
              >
                <TrashIcon size={18} aria-hidden="true" />
                Clear budget
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  )
}
