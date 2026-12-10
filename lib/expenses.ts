/**
 * EXPENSE DOMAIN LOGIC
 * Types, constants and pure helpers shared by every page.
 * Nothing in here touches the DOM or storage, so it is easy to unit test.
 */

import type { CategoryColorKey } from "./palette"

export interface ExpenseData {
  amount: number
  category: string
  subCategory?: string
  date: string // YYYY-MM-DD (local calendar date)
  time?: string
  description: string
  paymentMethod?: string
  tags?: string[]
  notes?: string
  isRecurring?: boolean
  recurringFrequency?: string
  location?: string
  splitWith?: string[]
}

export interface Expense extends ExpenseData {
  id: string
}

export interface Budget {
  /** Overall monthly limit in rupees. 0 means "not set". */
  monthly: number
  /** Optional per-category monthly limits. Missing / 0 means "not set". */
  categories: Record<string, number>
}

export interface CategoryDef {
  name: string
  /** Key into the category colour tokens (lib/palette.ts). Icons live in components/ui/CategoryIcon. */
  colorKey: CategoryColorKey
  subCategories: string[]
}

export const CATEGORIES: CategoryDef[] = [
  { name: "Food", colorKey: "food", subCategories: ["Restaurant", "Groceries", "Delivery", "Coffee", "Snacks"] },
  { name: "Transport", colorKey: "transport", subCategories: ["Fuel", "Uber/Ola", "Metro", "Bus", "Parking"] },
  { name: "Entertainment", colorKey: "entertainment", subCategories: ["Movies", "Games", "Streaming", "Events", "Sports"] },
  { name: "Shopping", colorKey: "shopping", subCategories: ["Clothes", "Electronics", "Home", "Gifts", "Online"] },
  { name: "Bills", colorKey: "bills", subCategories: ["Electricity", "Water", "Internet", "Phone", "Rent"] },
  { name: "Health", colorKey: "health", subCategories: ["Medicine", "Doctor", "Gym", "Insurance", "Wellness"] },
  { name: "Other", colorKey: "other", subCategories: ["Education", "Personal", "Investment", "Donation", "Misc"] },
]

export const PAYMENT_METHODS = ["Cash", "UPI", "Card", "Net Banking"] as const

export const RECURRING_OPTIONS = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
]

/** Highest amount accepted by the form; guards against typos like an extra zero run. */
export const MAX_AMOUNT = 100_000_000

export function categoryMeta(name: string): CategoryDef {
  return CATEGORIES.find((c) => c.name === name) ?? CATEGORIES[CATEGORIES.length - 1]
}

/* ---------------------------------------------
   DATES
   Expense dates are plain YYYY-MM-DD strings that mean "the calendar day the
   user picked". They must be compared as strings / local dates, never via
   toISOString(), which converts to UTC and shifts the day for users in India
   between 00:00 and 05:30.
   --------------------------------------------- */

const pad = (n: number) => String(n).padStart(2, "0")

/** Local calendar date as YYYY-MM-DD. */
export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Local month as YYYY-MM. */
export function toMonthKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

export function addDays(d: Date, days: number): Date {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  copy.setDate(copy.getDate() + days)
  return copy
}

/** Shift a month key by `delta` months (negative = past). */
export function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split("-").map(Number)
  return toMonthKey(new Date(y, m - 1 + delta, 1))
}

/** Parse YYYY-MM-DD as a local date (new Date("YYYY-MM-DD") would be UTC). */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = parseDateKey(value)
  return !Number.isNaN(d.getTime()) && toDateKey(d) === value
}

export function formatMonthLabel(monthKey: string): string {
  return parseDateKey(`${monthKey}-01`).toLocaleDateString("en-IN", { month: "short", year: "2-digit" })
}

export function formatDisplayDate(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

export function formatINR(amount: number): string {
  const rounded = Math.round(amount * 100) / 100
  return `₹${rounded.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

/* ---------------------------------------------
   FILTERING & AGGREGATION
   --------------------------------------------- */

export type DateFilter = "all" | "today" | "week" | "month" | "custom"

export function matchesDateFilter(
  expense: Expense,
  filter: DateFilter,
  range: { start: string; end: string },
  now: Date = new Date(),
): boolean {
  switch (filter) {
    case "today":
      return expense.date === toDateKey(now)
    case "week":
      return expense.date >= toDateKey(addDays(now, -6)) && expense.date <= toDateKey(now)
    case "month":
      return expense.date >= toDateKey(addDays(now, -29)) && expense.date <= toDateKey(now)
    case "custom":
      if (!range.start || !range.end) return true
      return expense.date >= range.start && expense.date <= range.end
    default:
      return true
  }
}

export type SortBy = "date-desc" | "date-asc" | "amount-desc" | "amount-asc"

export interface ExpenseFilters {
  query: string
  categories: string[]
  payments: string[]
  date: DateFilter
  range: { start: string; end: string }
  sort: SortBy
}

export const DEFAULT_FILTERS: ExpenseFilters = {
  query: "",
  categories: [],
  payments: [],
  date: "all",
  range: { start: "", end: "" },
  sort: "date-desc",
}

/** Search, filter and sort the expenses list (the Expenses page). */
export function filterExpenses(expenses: Expense[], f: ExpenseFilters, now: Date = new Date()): Expense[] {
  const q = f.query.trim().toLowerCase()
  const out = expenses.filter((e) => {
    if (
      q &&
      !(
        e.description.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.subCategory?.toLowerCase().includes(q) ||
        e.tags?.some((t) => t.toLowerCase().includes(q)) ||
        e.location?.toLowerCase().includes(q) ||
        e.notes?.toLowerCase().includes(q)
      )
    )
      return false
    if (f.categories.length > 0 && !f.categories.includes(e.category)) return false
    if (f.payments.length > 0 && !(e.paymentMethod && f.payments.includes(e.paymentMethod))) return false
    return matchesDateFilter(e, f.date, f.range, now)
  })
  // Dates are YYYY-MM-DD, so string comparison is chronological
  const when = (e: Expense) => `${e.date}${e.time ?? ""}`
  out.sort((a, b) => {
    switch (f.sort) {
      case "date-asc":
        return when(a).localeCompare(when(b))
      case "amount-desc":
        return b.amount - a.amount
      case "amount-asc":
        return a.amount - b.amount
      default:
        return when(b).localeCompare(when(a))
    }
  })
  return out
}

export function sumAmounts(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0)
}

export function expensesInMonth(expenses: Expense[], monthKey: string): Expense[] {
  return expenses.filter((e) => e.date.startsWith(monthKey))
}

export interface CategoryTotal {
  name: string
  amount: number
  count: number
  percent: number
}

/** Totals per category, largest first. Unknown categories are folded into "Other". */
export function categoryTotals(expenses: Expense[]): CategoryTotal[] {
  const map = new Map<string, { amount: number; count: number }>()
  for (const e of expenses) {
    const name = categoryMeta(e.category).name
    const entry = map.get(name) ?? { amount: 0, count: 0 }
    entry.amount += e.amount
    entry.count += 1
    map.set(name, entry)
  }
  const total = sumAmounts(expenses)
  return [...map.entries()]
    .map(([name, v]) => ({ name, ...v, percent: total > 0 ? (v.amount / total) * 100 : 0 }))
    .sort((a, b) => b.amount - a.amount)
}

export function paymentMethodTotals(expenses: Expense[]): { name: string; amount: number; count: number; percent: number }[] {
  const map = new Map<string, { amount: number; count: number }>()
  for (const e of expenses) {
    const name = e.paymentMethod ?? "Not specified"
    const entry = map.get(name) ?? { amount: 0, count: 0 }
    entry.amount += e.amount
    entry.count += 1
    map.set(name, entry)
  }
  const total = sumAmounts(expenses)
  return [...map.entries()]
    .map(([name, v]) => ({ name, ...v, percent: total > 0 ? (v.amount / total) * 100 : 0 }))
    .sort((a, b) => b.amount - a.amount)
}

/** Totals for the last `count` months, oldest first, ending with the month of `now`. */
export function monthlyTotals(expenses: Expense[], count: number, now: Date = new Date()): { month: string; amount: number }[] {
  const current = toMonthKey(now)
  const months: string[] = []
  for (let i = count - 1; i >= 0; i--) months.push(shiftMonth(current, -i))
  return months.map((month) => ({ month, amount: sumAmounts(expensesInMonth(expenses, month)) }))
}

/** Spend per local calendar day for the last `days` days, oldest first, ending today. */
export function dailyTotals(expenses: Expense[], days: number, now: Date = new Date()): { date: string; amount: number }[] {
  const keys = Array.from({ length: days }, (_, i) => toDateKey(addDays(now, i - days + 1)))
  const totals = new Map(keys.map((k) => [k, 0]))
  for (const e of expenses) {
    const t = totals.get(e.date)
    if (t !== undefined) totals.set(e.date, t + e.amount)
  }
  return keys.map((date) => ({ date, amount: totals.get(date) ?? 0 }))
}

export interface DashboardStats {
  total: number
  thisMonth: number
  /** All of last month. */
  lastMonth: number
  /** Last month up to the same day of the month as today (1st..today's date). */
  lastMonthToDate: number
  /**
   * Percent change of this month so far vs the same days of last month, or
   * null when there is nothing to compare with. Comparing 5 days of this month
   * with all 30 of last month would always look like a big drop.
   */
  monthChange: number | null
  avgPerDay: number
  thisMonthExpenses: Expense[]
}

export function dashboardStats(expenses: Expense[], now: Date = new Date()): DashboardStats {
  const thisKey = toMonthKey(now)
  const lastKey = shiftMonth(thisKey, -1)
  const thisMonthExpenses = expensesInMonth(expenses, thisKey)
  const lastMonthExpenses = expensesInMonth(expenses, lastKey)
  const thisMonth = sumAmounts(thisMonthExpenses)
  const lastMonth = sumAmounts(lastMonthExpenses)
  // "YYYY-MM-DD" compares correctly as a string; a short last month (e.g. Feb
  // on the 30th) simply includes all of it.
  const sameDayLastMonth = `${lastKey}-${String(now.getDate()).padStart(2, "0")}`
  const lastMonthToDate = sumAmounts(lastMonthExpenses.filter((e) => e.date <= sameDayLastMonth))
  return {
    total: sumAmounts(expenses),
    thisMonth,
    lastMonth,
    lastMonthToDate,
    monthChange: lastMonthToDate > 0 ? ((thisMonth - lastMonthToDate) / lastMonthToDate) * 100 : null,
    avgPerDay: thisMonth / now.getDate(),
    thisMonthExpenses,
  }
}

export function recentExpenses(expenses: Expense[], limit: number): Expense[] {
  return [...expenses]
    .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)))
    .slice(0, limit)
}

/** Spend / limit as a 0..n ratio, or null when no limit is set. */
export function budgetUsage(spent: number, limit: number): number | null {
  return limit > 0 ? spent / limit : null
}

/** A 0..1 share as a whole percent for progress bars, clamped to 0..100 (NaN → 0). */
export function meterPercent(value: number): number {
  if (Number.isNaN(value)) return 0
  return Math.min(100, Math.max(0, Math.round(value * 100)))
}

/** Share of a budget at which it is shown as "close to the limit". */
export const BUDGET_WARN_AT = 0.85

export type BudgetStatus = "none" | "unused" | "ok" | "near" | "over"

/**
 * Status of one budget line. "unused" (a limit with nothing spent yet) is kept
 * apart from "ok" so the page does not label every empty category "On track".
 */
export function budgetStatus(spent: number, limit: number): BudgetStatus {
  const usage = budgetUsage(spent, limit)
  if (usage === null) return "none"
  if (spent <= 0) return "unused"
  if (usage > 1) return "over"
  if (usage >= BUDGET_WARN_AT) return "near"
  return "ok"
}

/**
 * How much can still be spent per day for the rest of the month, today
 * included. Null when no limit is set or the limit is already used up.
 */
export function dailyAllowance(spent: number, limit: number, now: Date = new Date()): { perDay: number; daysLeft: number } | null {
  if (limit <= 0 || spent >= limit) return null
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const daysLeft = daysInMonth - now.getDate() + 1
  return { perDay: (limit - spent) / daysLeft, daysLeft }
}

/* ---------------------------------------------
   LIST EDITING (pure, so the rules are easy to test)
   --------------------------------------------- */

/**
 * Replace the expense with `id` by `data`, keeping its id and its position in
 * the list. If it no longer exists (for example it was deleted in another
 * tab while being edited) the edit is kept by adding it back at the front, so
 * the user's work is never silently lost.
 */
export function applyExpenseUpdate(list: Expense[], id: string, data: ExpenseData): Expense[] {
  const updated: Expense = { ...data, id }
  const index = list.findIndex((e) => e.id === id)
  if (index === -1) return [updated, ...list]
  return list.map((e, i) => (i === index ? updated : e))
}

/** Put a deleted expense back at (or as close as possible to) its old position. Ignores duplicates. */
export function restoreExpenseAt(list: Expense[], expense: Expense, index: number): Expense[] {
  if (list.some((e) => e.id === expense.id)) return list
  const at = Math.min(Math.max(index, 0), list.length)
  return [...list.slice(0, at), expense, ...list.slice(at)]
}

/* ---------------------------------------------
   PARSING (data read back from localStorage or an imported file)
   --------------------------------------------- */

/**
 * Length limits for text read back from storage or a backup file. They match
 * the form's maxLength, so a hand-edited backup cannot store megabytes of text
 * that slow every page down. Over-long text is cut, not rejected.
 */
export const TEXT_LIMITS = {
  id: 100,
  description: 120,
  location: 80,
  notes: 500,
  short: 40, // category, sub-category, payment method, time, frequency
  listItem: 120,
  listItems: 20,
} as const

function optionalString(value: unknown, max: number = TEXT_LIMITS.short): string | undefined {
  return typeof value === "string" && value.trim() ? value.slice(0, max) : undefined
}

function optionalStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined
  const items = value
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .slice(0, TEXT_LIMITS.listItems)
    .map((v) => v.slice(0, TEXT_LIMITS.listItem))
  return items.length ? items : undefined
}

/** Returns a clean Expense, or null if the value is not a usable expense. */
export function parseExpense(value: unknown): Expense | null {
  if (typeof value !== "object" || value === null) return null
  const v = value as Record<string, unknown>
  if (typeof v.id !== "string" || !v.id || v.id.length > TEXT_LIMITS.id) return null
  if (typeof v.amount !== "number" || !Number.isFinite(v.amount) || v.amount <= 0 || v.amount > MAX_AMOUNT) return null
  if (!isValidDateKey(v.date)) return null
  if (typeof v.description !== "string" || !v.description.trim()) return null

  return {
    id: v.id,
    amount: v.amount,
    category: categoryMeta(typeof v.category === "string" ? v.category : "Other").name,
    subCategory: optionalString(v.subCategory),
    date: v.date,
    time: optionalString(v.time),
    description: v.description.slice(0, TEXT_LIMITS.description),
    paymentMethod: optionalString(v.paymentMethod),
    tags: optionalStringArray(v.tags),
    notes: optionalString(v.notes, TEXT_LIMITS.notes),
    isRecurring: v.isRecurring === true ? true : undefined,
    recurringFrequency: optionalString(v.recurringFrequency),
    location: optionalString(v.location, TEXT_LIMITS.location),
    splitWith: optionalStringArray(v.splitWith),
  }
}

export function parseExpenses(raw: string | null | undefined): Expense[] {
  if (!raw) return []
  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return []
    const seen = new Set<string>()
    const result: Expense[] = []
    for (const item of data) {
      const expense = parseExpense(item)
      if (expense && !seen.has(expense.id)) {
        seen.add(expense.id)
        result.push(expense)
      }
    }
    return result
  } catch {
    return []
  }
}

export const EMPTY_BUDGET: Budget = { monthly: 0, categories: {} }

function cleanLimit(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 && value <= MAX_AMOUNT ? value : 0
}

export function parseBudget(raw: string | null | undefined): Budget {
  if (!raw) return EMPTY_BUDGET
  try {
    const data: unknown = JSON.parse(raw)
    if (typeof data !== "object" || data === null) return EMPTY_BUDGET
    const v = data as Record<string, unknown>
    const categories: Record<string, number> = {}
    if (typeof v.categories === "object" && v.categories !== null) {
      for (const cat of CATEGORIES) {
        const limit = cleanLimit((v.categories as Record<string, unknown>)[cat.name])
        if (limit > 0) categories[cat.name] = limit
      }
    }
    return { monthly: cleanLimit(v.monthly), categories }
  } catch {
    return EMPTY_BUDGET
  }
}

/* ---------------------------------------------
   EXPORT
   --------------------------------------------- */

const CSV_HEADERS = [
  "Date", "Time", "Amount (INR)", "Category", "Sub-category", "Description",
  "Payment method", "Tags", "Location", "Shared with", "Recurring", "Notes",
]

/**
 * Escape one CSV cell. Cells starting with = + - @ are prefixed with a quote so
 * spreadsheet apps do not execute them as formulas (CSV injection).
 */
export function csvCell(value: string | number | undefined): string {
  let text = value === undefined ? "" : String(value)
  if (/^[=+\-@\t\r]/.test(text) && typeof value === "string") text = `'${text}`
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function expensesToCsv(expenses: Expense[]): string {
  const rows = expenses.map((e) =>
    [
      e.date,
      e.time,
      e.amount,
      e.category,
      e.subCategory,
      e.description,
      e.paymentMethod,
      e.tags?.join("; "),
      e.location,
      e.splitWith?.join("; "),
      e.isRecurring ? (e.recurringFrequency ?? "yes") : "",
      e.notes,
    ]
      .map(csvCell)
      .join(","),
  )
  return [CSV_HEADERS.join(","), ...rows].join("\r\n")
}
