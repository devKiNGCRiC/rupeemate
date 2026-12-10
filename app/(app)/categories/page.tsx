/**
 * CATEGORIES PAGE
 * Every category with its total, share and sub-category breakdown.
 */

"use client"

import CategoryIcon from "@/components/ui/CategoryIcon"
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
        <p className="text-center font-rajdhani text-cyan-100/70 py-12" role="status">Loading your categories…</p>
      ) : expenses.length === 0 ? (
        <EmptyState
          icon={TagIcon}
          title="No categories yet"
          action={<ButtonLink href="/expenses#add-expense"><PlusIcon size={20} aria-hidden="true" />Add an expense</ButtonLink>}
          text="Add expenses and each category will show how much you spent and on what."
        />
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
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
              <li key={cat.name} className={`holo-card p-5 rounded-2xl border border-cyan-400/15 ${amount === 0 ? "opacity-70" : ""}`}>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon category={cat.name} size="lg" />
                    <div className="min-w-0">
                      <h2 className="font-orbitron text-base font-bold text-cyan-100">{cat.name}</h2>
                      <p className="font-rajdhani text-sm text-cyan-100/65">
                        {inCategory.length} {inCategory.length === 1 ? "expense" : "expenses"}
                      </p>
                    </div>
                  </div>
                  <p className="num text-2xl text-white shrink-0">{formatINR(amount)}</p>
                </div>

                <div className="h-2 bg-black/40 rounded-full overflow-hidden mb-1.5" aria-hidden="true">
                  <div className="h-full rounded-full bg-cyan-400" style={{ width: `${percent}%` }} />
                </div>
                <p className="font-rajdhani text-sm text-cyan-100/65 mb-4"><span className="num text-cyan-50">{Math.round(percent)}%</span> of all spending</p>

                {subs.length > 0 ? (
                  <ul className="space-y-1.5">
                    {subs.map(([name, value]) => (
                      <li key={name} className="flex items-center justify-between font-rajdhani text-base">
                        <span className="text-cyan-100/80">{name}</span>
                        <span className="num text-cyan-50">{formatINR(value)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="font-rajdhani text-base text-cyan-100/65">Nothing spent here yet.</p>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </PageShell>
  )
}
