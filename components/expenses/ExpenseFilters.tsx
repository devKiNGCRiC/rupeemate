"use client"

/**
 * EXPENSE FILTERS
 * Search, sort, quick date chips and the expandable filter panel.
 */

import { useState } from "react"
import { CaretDownIcon, FunnelSimpleIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react/ssr"
import { CATEGORIES, PAYMENT_METHODS, type DateFilter, type ExpenseFilters, type SortBy } from "@/lib/expenses"
import { chipClass, inputClass, labelClass } from "@/components/ui/form"
import { cn } from "@/lib/utils"

const DATE_CHIPS: { value: DateFilter; label: string }[] = [
  { value: "all", label: "All time" },
  { value: "today", label: "Today" },
  { value: "week", label: "Last 7 days" },
  { value: "month", label: "Last 30 days" },
]

const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item])

export function activeFilterCount(f: ExpenseFilters): number {
  return f.categories.length + f.payments.length + (f.date !== "all" ? 1 : 0) + (f.query ? 1 : 0)
}

export default function ExpenseFiltersBar({
  filters: f,
  onChange,
  onClear,
}: {
  filters: ExpenseFilters
  onChange: (patch: Partial<ExpenseFilters>) => void
  onClear: () => void
}) {
  const [open, setOpen] = useState(false)
  const count = activeFilterCount(f)

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <MagnifyingGlassIcon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search expenses"
            value={f.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="Search description, tags, notes"
            className={cn(inputClass, "pl-10 pr-10 [&::-webkit-search-cancel-button]:appearance-none")}
          />
          {f.query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onChange({ query: "" })}
              className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-sunken"
            >
              <XIcon size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="expense-filter-panel"
            onClick={() => setOpen(!open)}
            className={cn(inputClass, "flex w-auto items-center gap-2 font-semibold", open && "border-ink")}
          >
            <FunnelSimpleIcon size={18} aria-hidden="true" />
            Filters
            {count > 0 && <span className="num rounded-full bg-saffron px-1.5 text-xs text-on-saffron">{count}</span>}
          </button>
          <div className="relative flex-1 sm:flex-none">
            <select
              aria-label="Sort expenses"
              value={f.sort}
              onChange={(e) => onChange({ sort: e.target.value as SortBy })}
              className={cn(inputClass, "appearance-none pr-9")}
            >
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="amount-desc">Highest amount</option>
              <option value="amount-asc">Lowest amount</option>
            </select>
            <CaretDownIcon size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {DATE_CHIPS.map((chip) => (
          <button key={chip.value} type="button" aria-pressed={f.date === chip.value} onClick={() => onChange({ date: chip.value })} className={chipClass(f.date === chip.value)}>
            {chip.label}
          </button>
        ))}
        {count > 0 && (
          <button type="button" onClick={onClear} className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-sm font-semibold text-saffron-text hover:bg-saffron-wash">
            <XIcon size={14} aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>

      {open && (
        <div id="expense-filter-panel" className="grid gap-5 rounded-[var(--radius-card)] border border-line bg-surface p-4 sm:grid-cols-2">
          <fieldset>
            <legend className={labelClass}>Category</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button key={c.name} type="button" aria-pressed={f.categories.includes(c.name)} onClick={() => onChange({ categories: toggle(f.categories, c.name) })} className={chipClass(f.categories.includes(c.name))}>
                  {c.name}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className={labelClass}>Payment method</legend>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((m) => (
                <button key={m} type="button" aria-pressed={f.payments.includes(m)} onClick={() => onChange({ payments: toggle(f.payments, m) })} className={chipClass(f.payments.includes(m))}>
                  {m}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="sm:col-span-2">
            <legend className={labelClass}>Date range</legend>
            <div className="grid grid-cols-2 gap-3">
              {(["start", "end"] as const).map((edge) => (
                <div key={edge}>
                  <label htmlFor={`filter-${edge}`} className="mb-1 block text-sm text-ink-muted">{edge === "start" ? "From" : "To"}</label>
                  <input
                    id={`filter-${edge}`}
                    type="date"
                    value={f.range[edge]}
                    onChange={(e) => {
                      const range = { ...f.range, [edge]: e.target.value }
                      onChange(range.start && range.end ? { range, date: "custom" } : { range })
                    }}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </div>
  )
}
