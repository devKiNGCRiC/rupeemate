/**
 * ANALYTICS PAGE
 * Spending insights calculated from the expenses you saved.
 */

"use client"

import CategoryIcon from "@/components/ui/CategoryIcon"
import { useAppData } from "@/components/AppDataProvider"
import PageShell from "@/components/PageShell"
import EmptyState from "@/components/EmptyState"
import { ChartLineUpIcon, PlusIcon } from "@phosphor-icons/react/ssr"
import { ButtonLink } from "@/components/ui/Button"
import BarList from "@/components/ui/BarList"
import {
  categoryTotals,
  formatDisplayDate,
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
        <p className="text-center font-rajdhani text-cyan-100/70 py-12" role="status">Loading your analytics…</p>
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

  const card = "holo-card p-6 rounded-2xl border border-cyan-400/15"
  const heading = "text-lg font-orbitron font-bold text-cyan-100"

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {tiles.map((tile) => (
          <div key={tile.label} className="holo-card p-5 rounded-2xl border border-cyan-400/15">
            <p className="text-sm font-rajdhani font-semibold text-cyan-100/75 mb-1">{tile.label}</p>
            <p className="text-3xl num text-white">{tile.value}</p>
            {tile.note && <p className="mt-1 text-sm font-rajdhani text-cyan-100/65 truncate">{tile.note}</p>}
          </div>
        ))}
      </div>

      {/* Monthly trend. The current month is unfinished, so it is drawn as an
          outline and labelled "so far" instead of looking like a sudden drop. */}
      <section className={`${card} mb-6`} aria-labelledby="trend-heading">
        <h2 id="trend-heading" className={heading}>Last 6 months</h2>
        <p className="font-rajdhani text-sm text-cyan-100/65 mb-6">Total spent each month</p>
        <ul className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-56">
          {months.map((m, i) => {
            const current = i === months.length - 1
            return (
              <li key={m.month} className="flex flex-col items-center justify-end h-full gap-2 min-w-0">
                <span className="num text-xs sm:text-sm text-cyan-50 truncate max-w-full">{formatINR(Math.round(m.amount))}</span>
                <div className="w-full flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-md ${current ? "border-2 border-dashed border-cyan-400/80 bg-cyan-400/10" : "bg-cyan-400/70"}`}
                    style={{ height: `${m.amount > 0 ? Math.max(2, (m.amount / maxMonth) * 100) : 0}%` }}
                    aria-hidden="true"
                  />
                </div>
                <span className={`font-rajdhani text-xs sm:text-sm text-center leading-tight ${current ? "text-cyan-200 font-semibold" : "text-cyan-100/70"}`}>
                  {formatMonthLabel(m.month)}
                  {current && <span className="block text-cyan-100/65 font-normal">so far</span>}
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <section className={card} aria-labelledby="cat-heading">
          <h2 id="cat-heading" className={`${heading} mb-5`}>By category</h2>
          <BarList
            label="Spend by category"
            items={categories.map((c) => ({
              key: c.name,
              label: <span className="inline-flex items-center gap-2"><CategoryIcon category={c.name} size="sm" />{c.name}</span>,
              valueText: formatINR(c.amount),
              shareText: `${Math.round(c.percent)}%`,
              percent: c.percent,
            }))}
          />
        </section>

        <section className={card} aria-labelledby="pay-heading">
          <h2 id="pay-heading" className={`${heading} mb-5`}>By payment method</h2>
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
            <p className="mt-4 font-rajdhani text-sm text-cyan-100/65">
              &ldquo;Not specified&rdquo; are expenses added in Basic mode, which does not ask for a payment method.
            </p>
          )}
        </section>
      </div>

      {/* Top expenses */}
      <section className={card} aria-labelledby="top-heading">
        <h2 id="top-heading" className={`${heading} mb-3`}>Biggest expenses</h2>
        <ol className="divide-y divide-cyan-400/10">
          {topExpenses.map((e, i) => (
            <li key={e.id} className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-cyan-400/10 flex items-center justify-center num text-sm text-cyan-200 shrink-0">{i + 1}</span>
                <div className="min-w-0">
                  <p className="font-rajdhani text-base text-cyan-50 font-semibold truncate">{e.description}</p>
                  <p className="text-sm font-rajdhani text-cyan-100/65">{e.category}, {formatDisplayDate(e.date)}</p>
                </div>
              </div>
              <p className="text-lg num text-white shrink-0">{formatINR(e.amount)}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
