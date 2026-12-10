/**
 * EXPENSE FORM
 * Basic mode: amount, date, category, description.
 * Advanced mode adds sub-category and the AdvancedFields.
 * Editing always shows every field so saving never drops saved details.
 */

"use client"

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react"
import { CurrencyInrIcon, FloppyDiskIcon, ListPlusIcon, PencilSimpleIcon, PlusIcon, WarningCircleIcon } from "@phosphor-icons/react/ssr"
import CategoryPicker from "@/components/expense-form/CategoryPicker"
import AdvancedFields, { type AdvancedValues } from "@/components/expense-form/AdvancedFields"
import Button from "@/components/ui/Button"
import Card from "@/components/ui/Card"
import SegmentedControl from "@/components/ui/SegmentedControl"
import { chipClass, inputClass, labelClass, requiredMark } from "@/components/ui/form"
import { cn } from "@/lib/utils"
import {
  CATEGORIES,
  MAX_AMOUNT,
  isValidDateKey,
  toDateKey,
  type Expense,
  type ExpenseData,
} from "@/lib/expenses"
import type { QuickPick } from "@/lib/insights"

export type { ExpenseData }

interface ExpenseFormProps {
  /** Called with the validated data, both when adding and when saving an edit. */
  onSubmit: (expense: ExpenseData) => void
  mode: "basic" | "advanced"
  onModeChange: (mode: "basic" | "advanced") => void
  /**
   * When set, the form edits this expense instead of adding a new one. Render
   * it with key={expense.id} so the fields start from the right values.
   */
  editing?: Expense | null
  onCancelEdit?: () => void
  /** Frequent expenses offered as one-tap fills when adding (lib/insights quickPicks). */
  quickPicks?: QuickPick[]
}

const splitList = (value: string) => value.split(",").map((t) => t.trim()).filter(Boolean)

/**
 * Today's date in the user's time zone. The page is pre-rendered at build
 * time, so the server snapshot is empty and the browser fills in the real
 * date right after hydration (no build-date baked into the HTML).
 */
const noSubscribe = () => () => {}
function useToday(): string {
  return useSyncExternalStore(noSubscribe, () => toDateKey(new Date()), () => "")
}

export default function ExpenseForm({ onSubmit, mode: modeProp, onModeChange, editing = null, onCancelEdit, quickPicks = [] }: ExpenseFormProps) {
  const uid = useId()
  const id = (name: string) => `${uid}-${name}`

  // Editing always shows every field, so saving can never silently drop
  // details (tags, notes, ...) that an Advanced-mode expense already has.
  const mode = editing ? "advanced" : modeProp
  const amountRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) amountRef.current?.focus({ preventScroll: true })
  }, [editing])

  // Basic fields
  const [amount, setAmount] = useState(editing ? String(editing.amount) : "")
  const [category, setCategory] = useState(editing?.category ?? "Food")
  const [subCategory, setSubCategory] = useState(editing?.subCategory ?? "")
  // null = "today" (most expenses are logged on the day they happen)
  const [pickedDate, setDate] = useState<string | null>(editing?.date ?? null)
  const today = useToday()
  const date = pickedDate ?? today
  const [description, setDescription] = useState(editing?.description ?? "")

  // Advanced fields. New expenses default to Cash; an existing expense keeps
  // whatever it had (possibly nothing).
  const [adv, setAdv] = useState<AdvancedValues>({
    time: editing?.time ?? "",
    location: editing?.location ?? "",
    paymentMethod: editing ? (editing.paymentMethod ?? "") : "Cash",
    tags: editing?.tags?.join(", ") ?? "",
    splitWith: editing?.splitWith?.join(", ") ?? "",
    notes: editing?.notes ?? "",
    isRecurring: editing?.isRecurring ?? false,
    recurringFrequency: editing?.recurringFrequency ?? "monthly",
  })

  const [error, setError] = useState("")

  const currentCategory = CATEGORIES.find((c) => c.name === category)

  // Fill the form from a frequent expense, then put the cursor on the amount:
  // it is the one field most likely to differ this time.
  const applyPick = (p: QuickPick) => {
    setAmount(String(p.amount))
    setCategory(p.category)
    setDescription(p.description)
    setSubCategory(p.subCategory ?? "")
    if (p.paymentMethod) setAdv((a) => ({ ...a, paymentMethod: p.paymentMethod ?? a.paymentMethod }))
    setError("")
    requestAnimationFrame(() => amountRef.current?.select())
  }

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")

    if (!amount || !date || !description.trim()) {
      setError("Please fill all required fields")
      return
    }

    if (!isValidDateKey(date)) {
      setError("Please enter a valid date")
      return
    }

    const amountNum = Math.round(parseFloat(amount) * 100) / 100
    if (Number.isNaN(amountNum) || amountNum <= 0) {
      setError("Amount must be a positive number")
      return
    }
    if (amountNum > MAX_AMOUNT) {
      setError("Amount is too large. Please double-check it")
      return
    }

    const expenseData: ExpenseData = {
      amount: amountNum,
      category,
      date,
      description: description.trim(),
    }

    // Add advanced fields if in advanced mode
    if (mode === "advanced") {
      expenseData.subCategory = subCategory || undefined
      expenseData.time = adv.time || undefined
      expenseData.paymentMethod = adv.paymentMethod || undefined
      expenseData.tags = adv.tags ? splitList(adv.tags) : undefined
      expenseData.notes = adv.notes.trim() || undefined
      expenseData.isRecurring = adv.isRecurring || undefined
      expenseData.recurringFrequency = adv.isRecurring ? adv.recurringFrequency : undefined
      expenseData.location = adv.location.trim() || undefined
      expenseData.splitWith = adv.splitWith ? splitList(adv.splitWith) : undefined
    }

    onSubmit(expenseData)

    // Reset form (an edit unmounts this form afterwards, so this only matters when adding)
    setAmount("")
    setDate(null)
    setDescription("")
    setSubCategory("")
    // Payment method and recurring frequency stay as the last choice
    setAdv((a) => ({ ...a, time: "", tags: "", notes: "", isRecurring: false, location: "", splitWith: "" }))
    setError("")
  }

  return (
    <Card padded={false}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-[var(--radius-control)] bg-ink text-saffron">
            {editing ? <PencilSimpleIcon size={20} aria-hidden="true" /> : <PlusIcon size={20} weight="bold" aria-hidden="true" />}
          </span>
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">{editing ? "Edit expense" : "Add expense"}</h2>
            <p className="text-sm text-ink-muted">
              {editing ? "Changing a saved expense" : mode === "basic" ? "Just the essentials" : "Every detail"}
            </p>
          </div>
        </div>

        {/* Hidden while editing: editing always shows every field */}
        {!editing && (
          <SegmentedControl
            label="Form mode"
            value={mode}
            onChange={onModeChange}
            options={[
              { value: "basic", label: "Basic" },
              { value: "advanced", label: "Advanced", icon: <ListPlusIcon size={16} aria-hidden="true" /> },
            ]}
          />
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if (e.key === "Escape" && editing && onCancelEdit) onCancelEdit()
        }}
        className="space-y-5 p-5"
        noValidate
      >
        {error && (
          <div id={id("error")} role="alert" className="flex items-center gap-2 rounded-[var(--radius-control)] border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
            <WarningCircleIcon size={18} weight="fill" className="shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}

        {!editing && quickPicks.length > 0 && (
          <div role="group" aria-labelledby={id("quick")}>
            <p id={id("quick")} className={labelClass}>Quick add</p>
            {/* One swipeable row on phones so the amount field stays in view; wraps on wider screens */}
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              {quickPicks.map((p) => (
                <button
                  key={`${p.description}|${p.category}`}
                  type="button"
                  onClick={() => applyPick(p)}
                  className={cn(chipClass(false), "shrink-0")}
                  aria-label={`Fill in ${p.description}, ${p.category}, ₹${p.amount}`}
                >
                  <span className="max-w-40 truncate">{p.description}</span>
                  <span className="num text-ink-muted">₹{p.amount.toLocaleString("en-IN")}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={id("amount")} className={labelClass}>
              Amount <span className={requiredMark} aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <CurrencyInrIcon size={20} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
              <input
                id={id("amount")}
                ref={amountRef}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                required
                aria-required="true"
                aria-invalid={error && !amount ? true : undefined}
                value={amount}
                onChange={(e) => {
                  const value = e.target.value
                  // Allow only numbers and up to two decimal places
                  if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) setAmount(value)
                }}
                placeholder="0"
                className={cn(inputClass, "num min-h-14 pl-11 text-2xl")}
              />
            </div>
          </div>

          <div>
            <label htmlFor={id("date")} className={labelClass}>
              Date <span className={requiredMark} aria-hidden="true">*</span>
            </label>
            <input
              id={id("date")}
              type="date"
              required
              aria-required="true"
              aria-invalid={error && !date ? true : undefined}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={cn(inputClass, "min-h-14")}
            />
          </div>
        </div>

        <CategoryPicker
          value={category}
          onChange={(name) => {
            setCategory(name)
            setSubCategory("")
          }}
        />

        {mode === "advanced" && currentCategory && (
          <fieldset>
            <legend className={labelClass}>Sub-category</legend>
            <div className="flex flex-wrap gap-2">
              {currentCategory.subCategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  aria-pressed={subCategory === sub}
                  onClick={() => setSubCategory(subCategory === sub ? "" : sub)}
                  className={chipClass(subCategory === sub)}
                >
                  {sub}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div>
          <label htmlFor={id("description")} className={labelClass}>
            Description <span className={requiredMark} aria-hidden="true">*</span>
          </label>
          <input
            id={id("description")}
            type="text"
            required
            aria-required="true"
            aria-invalid={error && !description.trim() ? true : undefined}
            maxLength={120}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Lunch at the dhaba"
            className={inputClass}
          />
        </div>

        {mode === "advanced" && <AdvancedFields values={adv} onChange={(patch) => setAdv((a) => ({ ...a, ...patch }))} id={id} />}

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          {editing && (
            <Button variant="secondary" size="lg" onClick={onCancelEdit} className="sm:w-36">
              Cancel
            </Button>
          )}
          <Button type="submit" size="lg" className="flex-1">
            {editing ? (
              <>
                <FloppyDiskIcon size={20} aria-hidden="true" />
                Save changes
              </>
            ) : (
              <>
                <PlusIcon size={20} weight="bold" aria-hidden="true" />
                Add expense
              </>
            )}
          </Button>
        </div>

        {mode === "basic" && (
          <p className="text-center text-sm text-ink-muted">
            Need payment method, tags or notes?{" "}
            <button type="button" onClick={() => onModeChange("advanced")} className="font-semibold text-saffron-text underline underline-offset-2">
              Switch to Advanced
            </button>
          </p>
        )}
      </form>
    </Card>
  )
}
