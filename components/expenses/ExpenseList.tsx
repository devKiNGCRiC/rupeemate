/**
 * EXPENSE LIST
 * Total of what is shown, CSV export, and the rows (or an empty state).
 * Rows come PAGE_SIZE at a time: a year of expenses is over a thousand rows,
 * too many to render at once on a phone. The total always covers every match.
 * The parent resets the paging by changing this component's key when the
 * filters change.
 */

"use client"

import { useState } from "react"
import { DownloadSimpleIcon, MagnifyingGlassIcon, ReceiptIcon } from "@phosphor-icons/react/ssr"
import Button from "@/components/ui/Button"
import Card from "@/components/ui/Card"
import EmptyState from "@/components/EmptyState"
import ExpenseRow from "@/components/expenses/ExpenseRow"
import { formatINR, sumAmounts, type Expense } from "@/lib/expenses"

const PAGE_SIZE = 50

export default function ExpenseList({
  items,
  totalCount,
  filtered,
  editingId,
  onEdit,
  onDelete,
  onExport,
  onClearFilters,
}: {
  items: Expense[]
  totalCount: number
  filtered: boolean
  editingId: string | null
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  onExport: () => void
  onClearFilters: () => void
}) {
  const [limit, setLimit] = useState(PAGE_SIZE)

  if (totalCount === 0) {
    return <EmptyState icon={ReceiptIcon} title="No expenses yet" text="Add your first expense with the form. It is saved only in this browser; nothing is uploaded." />
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={MagnifyingGlassIcon}
        title="No matching expenses"
        text="Nothing matches your search or filters."
        action={<Button variant="secondary" onClick={onClearFilters}>Clear filters</Button>}
      />
    )
  }

  return (
    <Card padded={false}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div>
          <p className="text-sm text-ink-muted">{filtered ? "Filtered total" : "Total spent"}</p>
          <p className="num text-2xl text-ink">{formatINR(sumAmounts(items))}</p>
          <p className="text-sm text-ink-muted">
            {items.length} {items.length === 1 ? "expense" : "expenses"}
            {filtered && items.length !== totalCount && ` of ${totalCount}`}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={onExport}>
          <DownloadSimpleIcon size={16} aria-hidden="true" />
          Export CSV
        </Button>
      </div>
      <ul className="divide-y divide-line" aria-label="Expenses">
        {items.slice(0, limit).map((e) => (
          <li key={e.id}>
            <ExpenseRow expense={e} editing={editingId === e.id} onEdit={() => onEdit(e.id)} onDelete={() => onDelete(e.id)} />
          </li>
        ))}
      </ul>
      {items.length > limit && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5">
          <p className="text-sm text-ink-muted">
            Showing <span className="num text-ink">{limit}</span> of <span className="num text-ink">{items.length}</span>
          </p>
          <Button variant="secondary" size="sm" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
            Show {Math.min(PAGE_SIZE, items.length - limit)} more
          </Button>
        </div>
      )}
    </Card>
  )
}
