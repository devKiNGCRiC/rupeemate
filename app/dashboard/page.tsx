/**
 * DASHBOARD PAGE
 * This month first: what you spent, how it compares with the same days of
 * last month and what your budget still allows. Then where it went and the
 * latest entries. Everything is calculated from the expenses you saved.
 */

"use client"

import Link from "next/link"
import { ArrowDownRight, ArrowUpRight, Plus } from "lucide-react"
import PageShell from "@/components/PageShell"
import BarList from "@/components/ui/BarList"
import { useAppData } from "@/components/AppDataProvider"
import { STATUS_STYLES } from "@/components/ui/status"
import {
  budgetStatus,
  categoryMeta,
  categoryTotals,
  dailyAllowance,
  dashboardStats,
  formatDisplayDate,
  formatINR,
  recentExpenses,
} from "@/lib/expenses"

const card = "holo-card p-4 sm:p-5 rounded-2xl border border-cyan-400/15"
const cardLabel = "text-sm font-rajdhani font-semibold text-cyan-100/75"

export default function DashboardPage() {
  const { ready, expenses, budget } = useAppData()

  const now = new Date()
  const stats = dashboardStats(expenses, now)
  const categoryBreakdown = categoryTotals(stats.thisMonthExpenses)
  const recentTransactions = recentExpenses(expenses, 6)

  const change = stats.monthChange
  const status = budgetStatus(stats.thisMonth, budget.monthly)
  const allowance = dailyAllowance(stats.thisMonth, budget.monthly, now)
  const monthName = now.toLocaleDateString("en-IN", { month: "long" })
  const day = now.getDate()

  return (
    <PageShell title="DASHBOARD" subtitle={ready ? `Your spending in ${monthName} so far` : "Your spending this month so far"}>
      {!ready ? (
        <p className="text-center font-rajdhani text-cyan-100/70 py-12" role="status">Loading your dashboard…</p>
      ) : expenses.length === 0 ? (
        <div className="max-w-lg mx-auto text-center py-12">
          <div className="holo-card p-8 sm:p-10 rounded-3xl border border-cyan-400/20">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-cyan-400/10 flex items-center justify-center">
              <span className="text-4xl" aria-hidden="true">📊</span>
            </div>
            <h2 className="text-2xl font-orbitron font-bold neon-text-cyan mb-3">Nothing to show yet</h2>
            <p className="font-rajdhani text-cyan-100/75 mb-6 leading-relaxed">
              Add your first expense and your totals, monthly trend and category breakdown will appear here.
            </p>
            <Link
              href="/expenses#add-expense"
              className="inline-flex items-center gap-2 px-6 min-h-12 rounded-xl bg-cyan-400 text-black font-rajdhani font-bold text-base hover:bg-cyan-300 transition-colors"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
              Add your first expense
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* This month leads; the other figures support it */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
            <div className={`${card} col-span-2 border-cyan-400/40`}>
              <p className={cardLabel}>Spent in {monthName}</p>
              <p className="mt-1 text-4xl sm:text-5xl num text-white">{formatINR(stats.thisMonth)}</p>

              {change !== null ? (
                <p className="mt-3 flex items-center gap-1.5 font-rajdhani text-base text-cyan-100/80">
                  {change > 0
                    ? <ArrowUpRight className="w-4 h-4 text-amber-400" aria-hidden="true" />
                    : <ArrowDownRight className="w-4 h-4 text-emerald-400" aria-hidden="true" />}
                  <span>
                    <span className={`num ${change > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                      {Math.abs(Math.round(change))}% {change > 0 ? "more" : "less"}
                    </span>{" "}
                    than 1–{day} of last month ({formatINR(stats.lastMonthToDate)})
                  </span>
                </p>
              ) : (
                <p className="mt-3 font-rajdhani text-base text-cyan-100/70">
                  Nothing recorded for 1–{day} of last month to compare with.
                </p>
              )}

              {budget.monthly > 0 && (
                <div className="mt-4 pt-4 border-t border-cyan-400/10">
                  <div className="flex items-baseline justify-between gap-3 font-rajdhani text-base">
                    <span className={STATUS_STYLES[status].text}>
                      {status === "over"
                        ? `${formatINR(stats.thisMonth - budget.monthly)} over your ${formatINR(budget.monthly)} budget`
                        : `${formatINR(budget.monthly - stats.thisMonth)} left of ${formatINR(budget.monthly)}`}
                    </span>
                    {allowance && (
                      <span className="text-cyan-100/75 shrink-0">
                        <span className="num text-white">{formatINR(Math.floor(allowance.perDay))}</span>/day
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-black/40 overflow-hidden" aria-hidden="true">
                    <div
                      className={`h-full rounded-full ${STATUS_STYLES[status].bar}`}
                      style={{ width: `${Math.min(100, (stats.thisMonth / budget.monthly) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
              {budget.monthly === 0 && (
                <p className="mt-4 pt-4 border-t border-cyan-400/10 font-rajdhani text-base text-cyan-100/70">
                  <Link href="/budget" className="text-cyan-300 underline underline-offset-2">Set a monthly budget</Link>{" "}
                  to see what you can still spend each day.
                </p>
              )}
            </div>

            <div className={card}>
              <p className={cardLabel}>Average per day</p>
              <p className="mt-1 text-2xl sm:text-3xl num text-white">{formatINR(Math.round(stats.avgPerDay))}</p>
              <p className="mt-2 font-rajdhani text-sm text-cyan-100/65">Over the {day} {day === 1 ? "day" : "days"} of {monthName} so far</p>
            </div>

            <div className={card}>
              <p className={cardLabel}>Last month</p>
              <p className="mt-1 text-2xl sm:text-3xl num text-white">{formatINR(stats.lastMonth)}</p>
              <p className="mt-2 font-rajdhani text-sm text-cyan-100/65">
                All time: <span className="num text-cyan-50">{formatINR(stats.total)}</span> in {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
            <section className="holo-card p-5 sm:p-6 rounded-2xl border border-cyan-400/15 lg:col-span-2" aria-labelledby="by-category">
              <div className="flex items-baseline justify-between mb-5">
                <h2 id="by-category" className="text-lg font-orbitron font-bold text-cyan-100">By category</h2>
                <span className="text-sm font-rajdhani text-cyan-100/65">{monthName}</span>
              </div>
              {categoryBreakdown.length === 0 ? (
                <p className="font-rajdhani text-base text-cyan-100/70">No expenses recorded this month yet.</p>
              ) : (
                <BarList
                  label={`Spending by category in ${monthName}`}
                  items={categoryBreakdown.map((cat) => ({
                    key: cat.name,
                    label: `${categoryMeta(cat.name).icon} ${cat.name}`,
                    valueText: formatINR(cat.amount),
                    shareText: `${Math.round(cat.percent)}%`,
                    percent: cat.percent,
                  }))}
                />
              )}
              <Link href="/categories" className="inline-block mt-5 font-rajdhani text-base text-cyan-300 underline underline-offset-2">
                All categories
              </Link>
            </section>

            <section className="holo-card p-5 sm:p-6 rounded-2xl border border-cyan-400/15 lg:col-span-3" aria-labelledby="recent">
              <div className="flex items-baseline justify-between mb-4">
                <h2 id="recent" className="text-lg font-orbitron font-bold text-cyan-100">Latest expenses</h2>
                <Link href="/expenses" className="font-rajdhani text-base text-cyan-300 underline underline-offset-2">
                  See all
                </Link>
              </div>
              <ul className="divide-y divide-cyan-400/10">
                {recentTransactions.map((tx) => (
                  <li key={tx.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center text-lg shrink-0" aria-hidden="true">
                        {categoryMeta(tx.category).icon}
                      </div>
                      <div className="min-w-0">
                        <p className="font-rajdhani text-base text-cyan-50 font-semibold truncate">{tx.description}</p>
                        <p className="text-sm font-rajdhani text-cyan-100/65">
                          {tx.category}, {formatDisplayDate(tx.date)}
                        </p>
                      </div>
                    </div>
                    <p className="text-lg num text-white shrink-0">{formatINR(tx.amount)}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </PageShell>
  )
}
