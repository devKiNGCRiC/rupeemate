/**
 * DASHBOARD PAGE
 * This month first: what you spent, how it compares with the same days of
 * last month and what your budget still allows. Then where it went and the
 * latest entries. Everything is calculated from the expenses you saved.
 */

"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowDownRightIcon, ArrowUpRightIcon, ChartBarIcon, PlusIcon, SparkleIcon } from "@phosphor-icons/react/ssr"
import PageShell from "@/components/PageShell"
import { useAppData } from "@/components/AppDataProvider"
import BarList from "@/components/ui/BarList"
import Button, { ButtonLink } from "@/components/ui/Button"
import Toast, { type ToastType } from "@/components/Toast"
import BackupReminder from "@/components/dashboard/BackupReminder"
import DueNow from "@/components/dashboard/DueNow"
import Insights from "@/components/dashboard/Insights"
import Card, { CardTitle } from "@/components/ui/Card"
import CategoryIcon, { categoryColorVar } from "@/components/ui/CategoryIcon"
import Guilloche from "@/components/ui/Guilloche"
import Meter from "@/components/ui/Meter"
import Stat from "@/components/ui/Stat"
import StatusChip from "@/components/ui/StatusChip"
import { STATUS_STYLES } from "@/components/ui/status"
import EmptyState from "@/components/EmptyState"
import MiniBars from "@/components/charts/MiniBars"
import ExpenseLine from "@/components/expenses/ExpenseLine"
import {
  budgetStatus,
  budgetUsage,
  categoryTotals,
  dailyAllowance,
  dailyTotals,
  dashboardStats,
  formatINR,
  recentExpenses,
} from "@/lib/expenses"

const link = "font-semibold text-saffron-text underline-offset-2 hover:underline"

export default function DashboardPage() {
  const { ready, expenses, budget, loadDemo } = useAppData()
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null)
  const blocked = "Done, but your browser blocked saving. It will be lost when you close this tab."

  const now = new Date()
  const stats = dashboardStats(expenses, now)
  const categoryBreakdown = categoryTotals(stats.thisMonthExpenses)
  const recentTransactions = recentExpenses(expenses, 6)
  const last30 = dailyTotals(expenses, 30, now)

  const change = stats.monthChange
  const status = budgetStatus(stats.thisMonth, budget.monthly)
  const usage = budgetUsage(stats.thisMonth, budget.monthly)
  const allowance = dailyAllowance(stats.thisMonth, budget.monthly, now)
  const monthName = now.toLocaleDateString("en-IN", { month: "long" })
  const day = now.getDate()
  const compareMax = Math.max(stats.thisMonth, stats.lastMonthToDate, 1)

  return (
    <PageShell title="Dashboard" description={ready ? `Your spending in ${monthName} so far` : "Your spending this month so far"}>
      {!ready ? (
        <p className="py-12 text-center text-ink-muted" role="status">Loading your dashboard…</p>
      ) : expenses.length === 0 ? (
        <EmptyState
          icon={ChartBarIcon}
          title="Nothing to show yet"
          text="Add your first expense and this page will show what you spent this month, where it went and how much budget is left. Or look around with six months of sample data first."
          action={
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/expenses#add-expense">
                <PlusIcon size={20} weight="bold" aria-hidden="true" />
                Add an expense
              </ButtonLink>
              <Button variant="secondary" onClick={() => !loadDemo() && setToast({ message: blocked, type: "error" })}>
                <SparkleIcon size={20} aria-hidden="true" />
                Try with sample data
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <BackupReminder />
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* This month leads; the other figures support it */}
            <Card className="relative overflow-hidden sm:col-span-2" padded={false}>
              <Guilloche className="pointer-events-none absolute inset-y-0 right-0 h-full w-2/3 text-ink opacity-[0.08] [mask-image:linear-gradient(to_left,black_30%,transparent)]" />
              <div className="relative p-5 sm:p-6">
                <Stat
                  size="xl"
                  label={`Spent in ${monthName}`}
                  value={formatINR(stats.thisMonth)}
                  hint={
                    change !== null ? (
                      <span className="flex items-center gap-1.5 text-base">
                        {change > 0 ? (
                          <ArrowUpRightIcon size={18} weight="bold" className="text-warn-text" aria-hidden="true" />
                        ) : (
                          <ArrowDownRightIcon size={18} weight="bold" className="text-good" aria-hidden="true" />
                        )}
                        <span>
                          <span className={`num ${change > 0 ? "text-warn-text" : "text-good"}`}>
                            {Math.abs(Math.round(change))}% {change > 0 ? "more" : "less"}
                          </span>{" "}
                          than 1–{day} of last month
                        </span>
                      </span>
                    ) : (
                      <span className="text-base">Nothing recorded for 1–{day} of last month to compare with.</span>
                    )
                  }
                />

                {usage !== null ? (
                  <div className="mt-5 border-t border-line pt-4">
                    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span className={`font-medium ${STATUS_STYLES[status].text}`}>
                        {status === "over"
                          ? `${formatINR(stats.thisMonth - budget.monthly)} over your ${formatINR(budget.monthly)} budget`
                          : `${formatINR(budget.monthly - stats.thisMonth)} left of ${formatINR(budget.monthly)}`}
                      </span>
                      {allowance ? (
                        <span className="text-ink-muted">
                          <span className="num text-ink">{formatINR(Math.floor(allowance.perDay))}</span>/day for {allowance.daysLeft}{" "}
                          {allowance.daysLeft === 1 ? "day" : "days"}
                        </span>
                      ) : (
                        <StatusChip status={status} />
                      )}
                    </div>
                    <Meter value={usage} status={status} label="Monthly budget used" />
                  </div>
                ) : (
                  <p className="mt-5 border-t border-line pt-4 text-ink-muted">
                    <Link href="/budget" className={link}>Set a monthly budget</Link> to see what you can still spend each day.
                  </p>
                )}
              </div>
            </Card>

            <Card>
              <Stat label="Average per day" value={formatINR(Math.round(stats.avgPerDay))} hint={`Over ${day} ${day === 1 ? "day" : "days"} of ${monthName}`} />
              <MiniBars
                className="mt-4"
                values={last30.map((d) => d.amount)}
                highlightLast
                label={`Spend per day for the last 30 days; today ${formatINR(last30[29].amount)}`}
              />
              <p className="mt-1 flex justify-between text-xs text-ink-muted">
                <span>30 days ago</span>
                <span>Today</span>
              </p>
            </Card>

            <Card>
              <Stat label="Last month" value={formatINR(stats.lastMonth)} hint={`${expenses.length} ${expenses.length === 1 ? "expense" : "expenses"} in total`} />
              <div className="mt-4 space-y-2 text-sm">
                {[
                  { label: `1–${day} ${monthName}`, value: stats.thisMonth, color: "var(--color-saffron)" },
                  { label: `1–${day} last month`, value: stats.lastMonthToDate, color: "var(--color-ink)" },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="mb-1 flex justify-between gap-2 text-ink-muted">
                      <span className="truncate">{row.label}</span>
                      <span className="num text-ink">{formatINR(row.value)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-sunken" aria-hidden="true">
                      <div className="h-full rounded-full" style={{ width: `${(row.value / compareMax) * 100}%`, background: row.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Each card hides itself when it has nothing to say; the row collapses when both do */}
          <div className="mb-6 grid grid-cols-1 items-start gap-4 empty:hidden lg:grid-cols-2">
            <Insights expenses={expenses} spent={stats.thisMonth} limit={budget.monthly} now={now} />
            <DueNow onLogged={(message, saved) => setToast(saved ? { message, type: "success" } : { message: blocked, type: "error" })} />
          </div>

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-5">
            <Card as="section" className="lg:col-span-2" aria-labelledby="by-category">
              <CardTitle id="by-category" action={<span className="text-sm text-ink-muted">{monthName}</span>}>
                By category
              </CardTitle>
              {categoryBreakdown.length === 0 ? (
                <p className="text-ink-muted">No expenses recorded this month yet.</p>
              ) : (
                <BarList
                  label={`Spending by category in ${monthName}`}
                  items={categoryBreakdown.map((cat) => ({
                    key: cat.name,
                    label: (
                      <span className="inline-flex items-center gap-2">
                        <CategoryIcon category={cat.name} size="sm" />
                        {cat.name}
                      </span>
                    ),
                    valueText: formatINR(cat.amount),
                    shareText: `${Math.round(cat.percent)}%`,
                    percent: cat.percent,
                    color: categoryColorVar(cat.name),
                  }))}
                />
              )}
              <Link href="/categories" className={`mt-5 inline-block ${link}`}>
                All categories
              </Link>
            </Card>

            <Card as="section" className="lg:col-span-3" aria-labelledby="recent">
              <CardTitle id="recent" action={<Link href="/expenses" className={link}>See all</Link>}>
                Latest expenses
              </CardTitle>
              <ul className="-my-3 divide-y divide-line">
                {recentTransactions.map((tx) => (
                  <li key={tx.id}>
                    <ExpenseLine expense={tx} />
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </PageShell>
  )
}
