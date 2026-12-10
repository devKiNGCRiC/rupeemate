/**
 * EXPENSE LINE
 * Read-only row: category icon, description, category and date, amount.
 * Used on the dashboard and in analytics; the expenses list adds actions.
 */

import type { ReactNode } from "react"
import CategoryIcon from "@/components/ui/CategoryIcon"
import { formatDisplayDate, formatINR, type Expense } from "@/lib/expenses"

export default function ExpenseLine({ expense, meta, actions }: { expense: Expense; meta?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <CategoryIcon category={expense.category} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-ink">{expense.description}</p>
        <p className="truncate text-sm text-ink-muted">
          {meta ?? (
            <>
              {expense.category} · {formatDisplayDate(expense.date)}
            </>
          )}
        </p>
      </div>
      <p className="num shrink-0 text-lg text-ink">{formatINR(expense.amount)}</p>
      {actions}
    </div>
  )
}
