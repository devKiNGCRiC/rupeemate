/**
 * ANALYTICS PAGE
 * Spending insights calculated from the expenses you saved.
 */

"use client"

import CategoryIcon, { categoryColorVar } from "@/components/ui/CategoryIcon"
import Card, { CardTitle } from "@/components/ui/Card"
import Stat from "@/components/ui/Stat"
import ExpenseLine from "@/components/expenses/ExpenseLine"
import { useAppData } from "@/components/AppDataProvider"
import PageShell from "@/components/PageShell"
import EmptyState from "@/components/EmptyState"
import { ChartLineUpIcon, PlusIcon } from "@phosphor-icons/react/ssr"
import { ButtonLink } from "@/components/ui/Button"
import BarList from "@/components/ui/BarList"
import {
  categoryTotals,
  formatINR,
  formatMonthLabel,
  monthlyTotals,
  paymentMethodTotals,
  sumAmounts,
} from "@/lib/expenses"

export default function AnalyticsPage() {
  const { ready, expenses } = useAppData()

  return (
    <PageShell title="Analytics" description="Where your money goes, and how it changes over time">
      {!ready ? (
        <p className="py-12 text-center text-ink-muted" role="status">Loading your analytics…</p>
      ) : expenses.length === 0 ? (
        <EmptyState
          icon={ChartLineUpIcon}
          title="Nothing to analyse yet"
          action={<ButtonLink href="/expenses#add-expense"><PlusIcon size={20} aria-hidden="true" />Add an expense</ButtonLink>}
          text="Add a few expenses and this page will show your monthly trend, category split and biggest purchases."
        />
      ) : (
        <AnalyticsContent />
      )}
    </PageShell>
  )
}

function AnalyticsContent() {
  const { expenses } = useAppData()

  const total = sumAmounts(expenses)
  const largest = expenses.reduce((max, e) => (e.amount > max.amount ? e : max), expenses[0])
  const months = monthlyTotals(expenses, 6)
  const maxMonth = Math.max(...months.map((m) => m.amount), 1)
  const categories = categoryTotals(expenses)
  const methods = paymentMethodTotals(expenses)
  const topExpenses = [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 5)

  const tiles = [
    { label: "Total spent", value: formatINR(total) },
    { label: "Expenses", value: expenses.length.toLocaleString("en-IN") },
    { label: "Average expense", value: formatINR(Math.round(total / expenses.length)) },
    { label: "Largest expense", value: formatINR(largest.amount), note: largest.description },
  ]

  return (
    <>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <Card key={tile.label}>
            <Stat label={tile.label} value={tile.value} hint={tile.note && <span className="block truncate">{tile.note}</span>} />
          </Card>
        ))}
      </div>

      {/* Monthly trend. The current month is unfinished, so it is hatched and
          labelled "so far" instead of looking like a sudden drop. */}
      <Card as="section" className="mb-6" aria-labelledby="trend-heading">
        <CardTitle id="trend-heading" action={<span className="text-sm text-ink-muted">Total spent each month</span>}>
          Last 6 months
        </CardTitle>
        <ul className="grid h-60 grid-cols-6 items-end gap-2 sm:gap-6">
          {months.map((m, i) => {
            const current = i === months.length - 1
            return (
              <li key={m.month} className="flex h-full min-w-0 flex-col items-center justify-end gap-2">
                <span className="num max-w-full truncate text-xs text-ink sm:text-sm">{formatINR(Math.round(m.amount))}</span>
                <div className="flex w-full flex-1 items-end border-b border-line">
                  <div
                    className={current ? "w-full rounded-t-md border-2 border-b-0 border-saffron" : "w-full rounded-t-md bg-ink"}
                    style={{
                      height: `${m.amount > 0 ? Math.max(2, (m.amount / maxMonth) * 100) : 0}%`,
                      ...(current && {
                        background: "repeating-linear-gradient(135deg, rgba(232,115,28,0.28) 0 5px, transparent 5px 10px)",
                      }),
                    }}
                    aria-hidden="true"
                  />
                </div>
                <span className={`text-center text-xs leading-tight sm:text-sm ${current ? "font-semibold text-ink" : "text-ink-muted"}`}>
                  {formatMonthLabel(m.month)}
                  {current && <span className="block font-normal text-saffron-text">so far</span>}
                </span>
              </li>
            )
          })}
        </ul>
      </Card>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card as="section" aria-labelledby="cat-heading">
          <CardTitle id="cat-heading">By category</CardTitle>
          <BarList
            label="Spend by category"
            items={categories.map((c) => ({
              key: c.name,
              label: (
                <span className="inline-flex items-center gap-2">
                  <CategoryIcon category={c.name} size="sm" />
                  {c.name}
                </span>
              ),
              valueText: formatINR(c.amount),
              shareText: `${Math.round(c.percent)}%`,
              percent: c.percent,
              color: categoryColorVar(c.name),
            }))}
          />
        </Card>

        <Card as="section" aria-labelledby="pay-heading">
          <CardTitle id="pay-heading">By payment method</CardTitle>
          <BarList
            label="Spend by payment method"
            items={methods.map((m) => ({
              key: m.name,
              label: m.name,
              valueText: formatINR(m.amount),
              shareText: `${Math.round(m.percent)}%`,
              percent: m.percent,
            }))}
          />
          {methods.some((m) => m.name === "Not specified") && (
            <p className="mt-4 text-sm text-ink-muted">
              &ldquo;Not specified&rdquo; are expenses added in Basic mode, which does not ask for a payment method.
            </p>
          )}
        </Card>
      </div>

      <Card as="section" aria-labelledby="top-heading">
        <CardTitle id="top-heading">Biggest expenses</CardTitle>
        <ol className="-my-3 divide-y divide-line">
          {topExpenses.map((e) => (
            <li key={e.id}>
              <ExpenseLine expense={e} />
            </li>
          ))}
        </ol>
      </Card>
    </>
  )
}
