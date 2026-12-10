/**
 * INSIGHTS
 * Small, pure helpers that turn the expense list into suggestions:
 * quick-add picks, recurring bills that are due, a budget forecast and the
 * category that changed most. No DOM, no storage: easy to test.
 */

import { addDays, expensesInMonth, parseDateKey, shiftMonth, toDateKey, toMonthKey, type Expense } from "./expenses"

const keyOf = (e: Pick<Expense, "description" | "category">) => `${e.description.trim().toLowerCase()}|${e.category}`

/** Newest first; ties keep list order (the list is stored newest-added first). */
const byDateDesc = (a: Expense, b: Expense) => b.date.localeCompare(a.date)

/* ---------------------------------------------
   QUICK ADD
   --------------------------------------------- */

export interface QuickPick {
  description: string
  category: string
  subCategory?: string
  amount: number
  paymentMethod?: string
}

/**
 * Expenses the person logs again and again (same description and category at
 * least twice in the last 90 days), most frequent first. Each pick carries the
 * latest amount, which is the best guess for the next one.
 */
export function quickPicks(expenses: Expense[], now: Date = new Date(), limit = 6): QuickPick[] {
  const since = toDateKey(addDays(now, -90))
  const today = toDateKey(now)
  const groups = new Map<string, Expense[]>()
  for (const e of expenses) {
    if (e.date < since || e.date > today) continue
    const k = keyOf(e)
    groups.set(k, [...(groups.get(k) ?? []), e])
  }
  return [...groups.values()]
    .filter((g) => g.length >= 2)
    .map((g) => ({ count: g.length, latest: [...g].sort(byDateDesc)[0] }))
    .sort((a, b) => b.count - a.count || b.latest.date.localeCompare(a.latest.date))
    .slice(0, limit)
    .map(({ latest }) => ({
      description: latest.description.trim(),
      category: latest.category,
      subCategory: latest.subCategory,
      amount: latest.amount,
      paymentMethod: latest.paymentMethod,
    }))
}

/* ---------------------------------------------
   RECURRING
   --------------------------------------------- */

const daysIn = (year: number, monthIndex: number) => new Date(year, monthIndex + 1, 0).getDate()

/** The date one period after `dateKey`. Monthly and yearly clamp to the month's last day. */
export function nextOccurrence(dateKey: string, frequency: string | undefined): string {
  const d = parseDateKey(dateKey)
  if (frequency === "daily") return toDateKey(addDays(d, 1))
  if (frequency === "weekly") return toDateKey(addDays(d, 7))
  const months = frequency === "yearly" ? 12 : 1
  const y = d.getFullYear() + Math.floor((d.getMonth() + months) / 12)
  const m = (d.getMonth() + months) % 12
  return toDateKey(new Date(y, m, Math.min(d.getDate(), daysIn(y, m))))
}

export interface DueItem {
  /** The latest recurring entry, used as the template for the new one. */
  expense: Expense
  dueDate: string
}

/** A bill not logged for this long past its due date is treated as stopped. */
const STALE_AFTER_DAYS = 60

/**
 * Recurring expenses whose next date has arrived and that have no newer entry
 * yet. Any later entry with the same description and category counts as paid,
 * even if it was not ticked as recurring.
 */
export function dueRecurring(expenses: Expense[], now: Date = new Date()): DueItem[] {
  const today = toDateKey(now)
  const staleBefore = toDateKey(addDays(now, -STALE_AFTER_DAYS))
  const groups = new Map<string, Expense[]>()
  for (const e of expenses) {
    const k = keyOf(e)
    groups.set(k, [...(groups.get(k) ?? []), e])
  }
  const due: DueItem[] = []
  for (const group of groups.values()) {
    const sorted = [...group].sort(byDateDesc)
    const template = sorted.find((e) => e.isRecurring)
    if (!template) continue
    const dueDate = nextOccurrence(sorted[0].date, template.recurringFrequency)
    if (dueDate <= today && dueDate >= staleBefore) due.push({ expense: template, dueDate })
  }
  return due.sort((a, b) => a.dueDate.localeCompare(b.dueDate))
}

/* ---------------------------------------------
   FORECAST & CHANGE
   --------------------------------------------- */

export interface BudgetForecast {
  /** Month total if spending continues at this month's daily pace. */
  projected: number
  /** Day the limit is reached at this pace, or null if it is not reached this month. */
  crossesOn: string | null
  /** The limit is already exceeded. */
  over: boolean
}

/** Too few days make the pace meaningless (one big bill on the 1st would scream). */
const FORECAST_MIN_DAYS = 5

/**
 * Where the month is heading. `fixed` is the part of `spent` that is recurring
 * bills (rent, subscriptions): it is counted once, and only the day-to-day
 * rest is projected at its daily pace. Otherwise rent paid on the 1st would
 * make every forecast scream.
 */
export function budgetForecast(spent: number, limit: number, now: Date = new Date(), fixed = 0): BudgetForecast | null {
  const day = now.getDate()
  if (limit <= 0 || spent <= 0 || day < FORECAST_MIN_DAYS) return null
  const total = daysIn(now.getFullYear(), now.getMonth())
  const base = Math.min(Math.max(fixed, 0), spent)
  const pace = (spent - base) / day
  const over = spent > limit
  const crossDay = pace > 0 ? Math.ceil((limit - base) / pace) : Infinity
  return {
    projected: Math.round(base + pace * total),
    crossesOn: !over && crossDay <= total ? toDateKey(new Date(now.getFullYear(), now.getMonth(), crossDay)) : null,
    over,
  }
}

export interface CategoryChange {
  category: string
  current: number
  previous: number
  /** Whole percent, negative for a drop. */
  percent: number
}

/** Smaller changes are noise, not insight. */
const CHANGE_MIN_PERCENT = 25
const CHANGE_MIN_RUPEES = 300

/**
 * The category whose spending changed most (in rupees) between this month so
 * far and the same days of last month. Categories with nothing last month are
 * skipped: "new" is not a percentage.
 */
export function biggestChange(expenses: Expense[], now: Date = new Date()): CategoryChange | null {
  const today = toDateKey(now)
  const thisKey = toMonthKey(now)
  const lastKey = shiftMonth(thisKey, -1)
  const sameDayLastMonth = `${lastKey}-${String(now.getDate()).padStart(2, "0")}`
  const totals = (list: Expense[], until: string) => {
    const m = new Map<string, number>()
    for (const e of list) if (e.date <= until) m.set(e.category, (m.get(e.category) ?? 0) + e.amount)
    return m
  }
  const current = totals(expensesInMonth(expenses, thisKey), today)
  const previous = totals(expensesInMonth(expenses, lastKey), sameDayLastMonth)

  let best: CategoryChange | null = null
  for (const [category, prev] of previous) {
    if (prev <= 0) continue
    const cur = current.get(category) ?? 0
    const delta = cur - prev
    const percent = Math.round((delta / prev) * 100)
    if (Math.abs(percent) < CHANGE_MIN_PERCENT || Math.abs(delta) < CHANGE_MIN_RUPEES) continue
    if (!best || Math.abs(delta) > Math.abs(best.current - best.previous)) best = { category, current: cur, previous: prev, percent }
  }
  return best
}
