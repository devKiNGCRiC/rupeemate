"use client"

/**
 * ADVANCED FIELDS
 * Time, place, payment method, tags, who it was shared with, notes and the
 * recurring label. Only shown in Advanced mode (and always when editing).
 */

import { ArrowsClockwiseIcon, BankIcon, CreditCardIcon, DeviceMobileIcon, MoneyIcon } from "@phosphor-icons/react/ssr"
import { PAYMENT_METHODS, RECURRING_OPTIONS } from "@/lib/expenses"
import { chipClass, hintClass, inputClass, labelClass } from "@/components/ui/form"
import { cn } from "@/lib/utils"

export interface AdvancedValues {
  time: string
  location: string
  paymentMethod: string
  tags: string
  splitWith: string
  notes: string
  isRecurring: boolean
  recurringFrequency: string
}

const PAYMENT_ICONS = {
  Cash: MoneyIcon,
  UPI: DeviceMobileIcon,
  Card: CreditCardIcon,
  "Net Banking": BankIcon,
} as const

export default function AdvancedFields({
  values: v,
  onChange,
  id,
}: {
  values: AdvancedValues
  onChange: (patch: Partial<AdvancedValues>) => void
  /** Makes unique input ids. */
  id: (name: string) => string
}) {
  return (
    <div className="space-y-5 border-t border-line pt-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={id("time")} className={labelClass}>Time</label>
          <input id={id("time")} type="time" value={v.time} onChange={(e) => onChange({ time: e.target.value })} className={inputClass} />
        </div>
        <div>
          <label htmlFor={id("location")} className={labelClass}>Location</label>
          <input
            id={id("location")}
            type="text"
            maxLength={80}
            value={v.location}
            onChange={(e) => onChange({ location: e.target.value })}
            placeholder="e.g. Office, Lajpat Nagar"
            className={inputClass}
          />
        </div>
      </div>

      <fieldset>
        <legend className={labelClass}>Payment method</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PAYMENT_METHODS.map((method) => {
            const Icon = PAYMENT_ICONS[method]
            const on = v.paymentMethod === method
            return (
              <button
                key={method}
                type="button"
                aria-pressed={on}
                onClick={() => onChange({ paymentMethod: on ? "" : method })}
                className={cn(chipClass(on), "min-h-11 justify-center rounded-[var(--radius-control)]")}
              >
                <Icon size={18} aria-hidden="true" />
                {method}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor={id("tags")} className={labelClass}>Tags</label>
        <input
          id={id("tags")}
          type="text"
          maxLength={120}
          value={v.tags}
          onChange={(e) => onChange({ tags: e.target.value })}
          placeholder="e.g. work, lunch, team"
          className={inputClass}
          aria-describedby={id("tags-hint")}
        />
        <p id={id("tags-hint")} className={hintClass}>Separate with commas.</p>
      </div>

      <div>
        <label htmlFor={id("split")} className={labelClass}>Shared with</label>
        <input
          id={id("split")}
          type="text"
          maxLength={120}
          value={v.splitWith}
          onChange={(e) => onChange({ splitWith: e.target.value })}
          placeholder="e.g. Priya, Arjun"
          className={inputClass}
          aria-describedby={id("split-hint")}
        />
        <p id={id("split-hint")} className={hintClass}>A note of who shared it. Amounts are not divided.</p>
      </div>

      <div>
        <label htmlFor={id("notes")} className={labelClass}>Notes</label>
        <textarea
          id={id("notes")}
          maxLength={500}
          value={v.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          placeholder="Anything else worth remembering"
          rows={2}
          className={cn(inputClass, "resize-none py-3")}
        />
      </div>

      <div className="rounded-[var(--radius-control)] border border-line bg-sunken/50 p-4">
        <label className="flex cursor-pointer items-start justify-between gap-4">
          <span className="flex items-start gap-3">
            <ArrowsClockwiseIcon size={20} className="mt-0.5 shrink-0 text-ink" aria-hidden="true" />
            <span>
              <span className="block text-sm font-semibold text-ink">Recurring expense</span>
              <span className="block text-sm text-ink-muted">A label only. It is not added again automatically.</span>
            </span>
          </span>
          <input
            type="checkbox"
            checked={v.isRecurring}
            onChange={(e) => onChange({ isRecurring: e.target.checked })}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-ink/20 transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-saffron peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-saffron"
          />
        </label>

        {v.isRecurring && (
          <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3" role="group" aria-label="Recurring frequency">
            {RECURRING_OPTIONS.map((o) => (
              <button
                key={o.value}
                type="button"
                aria-pressed={v.recurringFrequency === o.value}
                onClick={() => onChange({ recurringFrequency: o.value })}
                className={chipClass(v.recurringFrequency === o.value)}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
