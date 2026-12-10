/**
 * INSIGHTS
 * Up to two plain sentences: where this month is heading against the budget,
 * and the category that changed most since last month. Nothing when there is
 * nothing useful to say.
 */

import { TrendDownIcon, TrendUpIcon, WarningIcon, CheckCircleIcon } from "@phosphor-icons/react/ssr"
import type { Icon } from "@phosphor-icons/react"
import Card, { CardTitle } from "@/components/ui/Card"
import { formatINR, parseDateKey, sumAmounts, toMonthKey, type Expense } from "@/lib/expenses"
import { biggestChange, budgetForecast } from "@/lib/insights"

interface Line {
  icon: Icon
  tone: string
  text: React.ReactNode
}

export default function Insights({ expenses, spent, limit, now }: { expenses: Expense[]; spent: number; limit: number; now: Date }) {
  const lines: Line[] = []
  const thisMonth = toMonthKey(now)
  const fixed = sumAmounts(expenses.filter((e) => e.isRecurring && e.date.startsWith(thisMonth)))
  const forecast = budgetForecast(spent, limit, now, fixed)
  if (forecast && !forecast.over) {
    if (forecast.crossesOn) {
      const day = parseDateKey(forecast.crossesOn).toLocaleDateString("en-IN", { day: "numeric", month: "long" })
      lines.push({
        icon: WarningIcon,
        tone: "text-warn-text",
        text: (
          <>
            At this pace you will use up your budget by <strong className="font-semibold text-ink">{day}</strong> and end the month near{" "}
            <span className="num text-ink">{formatINR(forecast.projected)}</span>.
          </>
        ),
      })
    } else {
      lines.push({
        icon: CheckCircleIcon,
        tone: "text-good",
        text: (
          <>
            On track: at this pace the month ends near <span className="num text-ink">{formatINR(forecast.projected)}</span>, inside your{" "}
            <span className="num text-ink">{formatINR(limit)}</span> budget.
          </>
        ),
      })
    }
  }

  const change = biggestChange(expenses, now)
  if (change) {
    const up = change.percent > 0
    lines.push({
      icon: up ? TrendUpIcon : TrendDownIcon,
      tone: up ? "text-warn-text" : "text-good",
      text: (
        <>
          <strong className="font-semibold text-ink">{change.category}</strong> is {up ? "up" : "down"}{" "}
          <span className="num text-ink">{Math.abs(change.percent)}%</span> on the same days last month (
          <span className="num">{formatINR(change.current)}</span> vs <span className="num">{formatINR(change.previous)}</span>).
        </>
      ),
    })
  }

  if (lines.length === 0) return null

  return (
    <Card as="section" aria-labelledby="insights-heading">
      <CardTitle id="insights-heading">Insights</CardTitle>
      <ul className="space-y-3">
        {lines.map(({ icon: I, tone, text }, i) => (
          <li key={i} className="flex gap-3 text-ink-muted">
            <I size={22} weight="duotone" className={`mt-0.5 shrink-0 ${tone}`} aria-hidden="true" />
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </Card>
  )
}
