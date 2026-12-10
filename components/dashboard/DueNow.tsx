"use client"

/**
 * DUE NOW
 * Recurring bills whose next date has come. One tap logs today's entry with
 * the same details; the item then disappears because a newer entry exists.
 */

import { CalendarCheckIcon } from "@phosphor-icons/react/ssr"
import Button from "@/components/ui/Button"
import Card, { CardTitle } from "@/components/ui/Card"
import CategoryIcon from "@/components/ui/CategoryIcon"
import { useAppData } from "@/components/AppDataProvider"
import { RECURRING_OPTIONS, formatDisplayDate, formatINR, toDateKey, type ExpenseData } from "@/lib/expenses"
import { dueRecurring, type DueItem } from "@/lib/insights"

const frequencyLabel = (f?: string) => RECURRING_OPTIONS.find((o) => o.value === f)?.label ?? "Monthly"

export default function DueNow({ onLogged }: { onLogged: (message: string, saved: boolean) => void }) {
  const { expenses, addExpense } = useAppData()
  const due = dueRecurring(expenses)
  if (due.length === 0) return null

  const log = ({ expense }: DueItem) => {
    // Copy the bill's details, not its id or any one-off note
    const { amount, category, subCategory, description, paymentMethod, tags, isRecurring, recurringFrequency, location, splitWith } = expense
    const data: ExpenseData = {
      amount, category, subCategory, description, paymentMethod, tags, isRecurring, recurringFrequency, location, splitWith,
      date: toDateKey(new Date()),
    }
    const saved = addExpense(data)
    onLogged(`${expense.description} logged for today`, saved)
  }

  return (
    <Card as="section" aria-labelledby="due-heading">
      <CardTitle id="due-heading" action={<CalendarCheckIcon size={22} className="text-ink-muted" aria-hidden="true" />}>
        Due now
      </CardTitle>
      <ul className="-my-3 divide-y divide-line">
        {due.map((item) => (
          <li key={item.expense.id} className="flex flex-wrap items-center gap-3 py-3">
            <CategoryIcon category={item.expense.category} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink">{item.expense.description}</p>
              <p className="text-sm text-ink-muted">
                {frequencyLabel(item.expense.recurringFrequency)} · due {formatDisplayDate(item.dueDate)}
              </p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => log(item)} aria-label={`Log ${item.expense.description}, ${formatINR(item.expense.amount)}, for today`}>
              Log <span className="num">{formatINR(item.expense.amount)}</span>
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  )
}
