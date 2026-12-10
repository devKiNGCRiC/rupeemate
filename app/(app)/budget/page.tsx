/**
 * BUDGET PAGE
 * Set a monthly limit (overall and per category) and track this month's spend
 * against it. Limits are saved in this browser next to your expenses.
 */

"use client"

import CategoryIcon from "@/components/ui/CategoryIcon"
import { useState } from "react"
import { Save, Trash2 } from "lucide-react"
import { useAppData } from "@/components/AppDataProvider"
import PageShell from "@/components/PageShell"
import Toast, { type ToastType } from "@/components/Toast"
import { STATUS_STYLES } from "@/components/ui/status"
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
        <p className="text-center font-rajdhani text-cyan-100/70 py-12" role="status">Loading your budget…</p>
      )}
    </PageShell>
  )
}

/** One budget line: label, status, bar and the numbers under it. */
function BudgetLine({ label, spent, limit, large = false }: { label: string; spent: number; limit: number; large?: boolean }) {
  const status = budgetStatus(spent, limit)
  const style = STATUS_STYLES[status]
  const usage = budgetUsage(spent, limit) ?? 0
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 mb-2">
        <span className={`font-rajdhani font-semibold text-cyan-50 ${large ? "text-lg" : "text-base"}`}>{label}</span>
        <span className={`font-rajdhani text-sm font-semibold ${style.text}`}>{style.label}</span>
      </div>
      <div
        className={`${large ? "h-3" : "h-2"} rounded-full bg-black/40 overflow-hidden ring-1 ring-inset ring-cyan-400/10`}
        role="progressbar"
        aria-label={`${label} budget used`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, Math.round(usage * 100))}
      >
        <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${Math.min(100, usage * 100)}%` }} />
      </div>
      <p className="mt-1.5 font-rajdhani text-sm text-cyan-100/75">
        <span className="num text-cyan-50">{formatINR(spent)}</span> of {formatINR(limit)}
        {status === "over"
          ? <span className="text-rose-300">, {formatINR(spent - limit)} over</span>
          : `, ${formatINR(limit - spent)} left`}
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

  const inputClass =
    "w-full px-4 py-3 min-h-12 rounded-xl bg-black/40 border border-cyan-400/20 text-white font-rajdhani placeholder:text-cyan-100/50 focus:outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progress */}
        <section className="holo-card p-6 rounded-2xl border border-cyan-400/15" aria-labelledby="progress-heading">
          <h2 id="progress-heading" className="text-lg font-orbitron font-bold text-cyan-100 mb-5">This month</h2>

          {overall === null && limitedCategories.length === 0 ? (
            <p className="font-rajdhani text-base text-cyan-100/75 leading-relaxed">
              You have not set a budget yet. Enter a monthly limit (and optionally limits per category) and your progress will show up here.
              So far this month you have spent <span className="num text-white">{formatINR(thisMonth.thisMonth)}</span>.
            </p>
          ) : (
            <div className="space-y-6">
              {overall !== null && (
                <div>
                  {allowance && (
                    <div className="mb-5 p-4 rounded-xl bg-cyan-400/5 border border-cyan-400/20">
                      <p className="font-rajdhani text-sm font-semibold text-cyan-100/75">You can spend</p>
                      <p className="num text-4xl text-white">
                        {formatINR(Math.floor(allowance.perDay))}<span className="text-xl text-cyan-100/75 font-semibold"> a day</span>
                      </p>
                      <p className="font-rajdhani text-sm text-cyan-100/75">
                        for the {allowance.daysLeft} {allowance.daysLeft === 1 ? "day" : "days"} left this month, today included
                      </p>
                    </div>
                  )}
                  <BudgetLine label="Overall" spent={thisMonth.thisMonth} limit={budget.monthly} large />
                </div>
              )}

              {limitedCategories.length > 0 && (
                <div className="space-y-5 pt-1">
                  {limitedCategories.map((cat) => (
                    <BudgetLine
                      key={cat.name}
                      label={cat.name}
                      spent={spentByCategory.get(cat.name) ?? 0}
                      limit={budget.categories[cat.name]}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Editor */}
        <section className="holo-card p-6 rounded-2xl border border-cyan-400/15" aria-labelledby="edit-heading">
          <h2 id="edit-heading" className="text-lg font-orbitron font-bold text-cyan-100 mb-5">Set limits</h2>

          <form onSubmit={handleSave} className="space-y-5" noValidate>
            {error && (
              <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-400/40 font-rajdhani text-sm text-rose-100">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="budget-monthly" className="block mb-2 font-rajdhani font-semibold text-sm text-cyan-100">
                Monthly budget (₹)
              </label>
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
                className={inputClass}
              />
            </div>

            <fieldset>
              <legend className="mb-2 font-rajdhani font-semibold text-sm text-cyan-100">
                Category limits (optional)
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CATEGORIES.map((cat) => (
                  <div key={cat.name}>
                    <label htmlFor={`budget-${cat.name}`} className="block mb-1 font-rajdhani text-sm text-cyan-100/75">
                      <span className="inline-flex items-center gap-2"><CategoryIcon category={cat.name} size="sm" />{cat.name}</span>
                    </label>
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
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </fieldset>

            {budget.monthly > 0 && categorySum > budget.monthly && (
              <p className="font-rajdhani text-sm text-amber-300">
                Your category limits add up to {formatINR(categorySum)}, which is more than your monthly budget of {formatINR(budget.monthly)}.
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 min-h-12 rounded-xl font-rajdhani font-bold text-base bg-cyan-400 text-black hover:bg-cyan-300 transition-colors cursor-pointer"
              >
                <Save className="w-5 h-5" aria-hidden="true" />
                Save budget
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={budget.monthly === 0 && limitedCategories.length === 0}
                className="flex items-center justify-center gap-2 px-5 min-h-12 rounded-xl font-rajdhani font-semibold text-base bg-black/40 border border-rose-400/30 text-rose-200 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                Clear budget
              </button>
            </div>
          </form>
        </section>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  )
}
