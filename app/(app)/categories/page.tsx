/**
 * CATEGORIES PAGE
 * Every category with its total, share and sub-category breakdown.
 */

"use client"

import CategoryIcon, { categoryColorVar } from "@/components/ui/CategoryIcon"
import Card from "@/components/ui/Card"
import BarList from "@/components/ui/BarList"
import { useAppData } from "@/components/AppDataProvider"
import PageShell from "@/components/PageShell"
import EmptyState from "@/components/EmptyState"
import { TagIcon, PlusIcon } from "@phosphor-icons/react/ssr"
import { ButtonLink } from "@/components/ui/Button"
import {
  CATEGORIES,
  categoryMeta,
  formatINR,
  sumAmounts,
} from "@/lib/expenses"

export default function CategoriesPage() {
  const { ready, expenses } = useAppData()

  const total = sumAmounts(expenses)

  // Biggest first, so the category that matters most is at the top; empty
  // categories go last.
  const rows = CATEGORIES.map((cat) => {
    const inCategory = expenses.filter((e) => categoryMeta(e.category).name === cat.name)
    return { cat, inCategory, amount: sumAmounts(inCategory) }
  }).sort((a, b) => b.amount - a.amount)

  return (
    <PageShell title="Categories" description="Your spending grouped by category and sub-category">
      {!ready ? (
        <p className="py-12 text-center text-ink-muted" role="status">Loading your categories…</p>
      ) : expenses.length === 0 ? (
        <EmptyState
          icon={TagIcon}
          title="No categories yet"
          action={<ButtonLink href="/expenses#add-expense"><PlusIcon size={20} aria-hidden="true" />Add an expense</ButtonLink>}
          text="Add expenses and each category will show how much you spent and on what."
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ cat, inCategory, amount }) => {
            const percent = total > 0 ? (amount / total) * 100 : 0

            // Sub-category totals; expenses without one are grouped as "No sub-category"
            const subMap = new Map<string, number>()
            for (const e of inCategory) {
              const key = e.subCategory ?? "No sub-category"
              subMap.set(key, (subMap.get(key) ?? 0) + e.amount)
            }
            const subs = [...subMap.entries()].sort((a, b) => b[1] - a[1])

            return (
              <Card as="li" key={cat.name} className={amount === 0 ? "bg-surface/60" : undefined}>
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <CategoryIcon category={cat.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-display text-lg font-semibold text-ink">{cat.name}</h2>
                    <p className="text-sm text-ink-muted">
                      {inCategory.length} {inCategory.length === 1 ? "expense" : "expenses"} ·{" "}
                      <span className="num" title="Share of all spending">{Math.round(percent)}%</span>
                    </p>
                  </div>
                  <p className="num min-w-0 max-w-full break-words text-2xl text-ink">{formatINR(amount)}</p>
                </div>

                <div className="mb-5 h-2 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
                  <div className="h-full rounded-full" style={{ width: `${percent}%`, background: categoryColorVar(cat.name) }} />
                </div>

                {subs.length > 0 ? (
                  <BarList
                    label={`${cat.name} by sub-category`}
                    items={subs.map(([name, value]) => ({
                      key: name,
                      label: <span className="text-sm text-ink-muted">{name}</span>,
                      valueText: formatINR(value),
                      percent: amount > 0 ? (value / amount) * 100 : 0,
                      color: categoryColorVar(cat.name),
                    }))}
                  />
                ) : (
                  <p className="text-ink-muted">Nothing spent here yet.</p>
                )}
              </Card>
            )
          })}
        </ul>
      )}
    </PageShell>
  )
}
