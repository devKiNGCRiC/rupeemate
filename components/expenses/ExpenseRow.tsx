/**
 * EXPENSE ROW
 * One expense in the list, with every saved detail and edit / delete actions.
 */

import { ArrowsClockwiseIcon, MapPinIcon, PencilSimpleIcon, TagIcon, TrashIcon, UsersIcon } from "@phosphor-icons/react/ssr"
import { IconButton } from "@/components/ui/Button"
import ExpenseLine from "@/components/expenses/ExpenseLine"
import { formatDisplayDate, type Expense } from "@/lib/expenses"
import { cn } from "@/lib/utils"

const detail = "inline-flex items-center gap-1 rounded-full bg-sunken px-2 py-0.5 text-xs text-ink-muted"

export default function ExpenseRow({
  expense: e,
  editing,
  onEdit,
  onDelete,
}: {
  expense: Expense
  editing: boolean
  onEdit: () => void
  onDelete: () => void
}) {
  const meta = [e.category, e.subCategory, e.paymentMethod, `${formatDisplayDate(e.date)}${e.time ? `, ${e.time}` : ""}`].filter(Boolean).join(" · ")
  const hasDetails = e.location || e.tags?.length || e.splitWith?.length || e.isRecurring

  return (
    <div className={cn("px-4 sm:px-5", editing && "bg-saffron/10")}>
      <ExpenseLine
        expense={e}
        meta={meta}
        actions={
          <div className="-mb-2 -mr-2 flex shrink-0 sm:mb-0">
            <IconButton label={`Edit expense: ${e.description}`} onClick={onEdit}>
              <PencilSimpleIcon size={18} aria-hidden="true" />
            </IconButton>
            <IconButton label={`Delete expense: ${e.description}`} onClick={onDelete} className="hover:bg-danger/10 hover:text-danger">
              <TrashIcon size={18} aria-hidden="true" />
            </IconButton>
          </div>
        }
      />
      {hasDetails && (
        <div className="-mt-1 flex flex-wrap gap-1.5 pb-3 pl-[3.25rem]">
          {e.isRecurring && (
            <span className={detail}>
              <ArrowsClockwiseIcon size={12} aria-hidden="true" />
              {e.recurringFrequency ?? "Recurring"}
            </span>
          )}
          {e.location && (
            <span className={detail}>
              <MapPinIcon size={12} aria-hidden="true" />
              {e.location}
            </span>
          )}
          {e.tags?.map((t) => (
            <span key={t} className={detail}>
              <TagIcon size={12} aria-hidden="true" />
              {t}
            </span>
          ))}
          {e.splitWith?.length ? (
            <span className={detail}>
              <UsersIcon size={12} aria-hidden="true" />
              Shared with {e.splitWith.join(", ")}
            </span>
          ) : null}
        </div>
      )}
    </div>
  )
}
