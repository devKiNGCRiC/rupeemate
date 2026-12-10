/**
 * DEMO DATA
 * About six months of believable spending for someone living in an Indian
 * city, so a first-time visitor (and the end-to-end tests) can see every
 * screen with data. Deterministic: the same day always gives the same list.
 * Every id starts with DEMO_ID_PREFIX so the samples can be removed later
 * without touching anything the person typed in.
 */

import { addDays, toDateKey, type Budget, type Expense } from "./expenses"

export const DEMO_ID_PREFIX = "demo_"
export const DEMO_DAYS = 185

export const isDemoExpense = (e: Pick<Expense, "id">) => e.id.startsWith(DEMO_ID_PREFIX)

export const demoBudget: Budget = {
  monthly: 30000,
  categories: { Food: 7000, Transport: 2500, Entertainment: 1500, Shopping: 3000 },
}

type Template = Omit<Expense, "id" | "date" | "amount"> & { base: number; spread: number }

/** Every `every` days, starting `offset` days back from today. */
const ROUTINE: { every: number; offset: number; t: Template }[] = [
  { every: 2, offset: 0, t: { description: "Filter coffee", category: "Food", subCategory: "Coffee", paymentMethod: "UPI", base: 40, spread: 30 } },
  { every: 7, offset: 1, t: { description: "Metro card recharge", category: "Transport", subCategory: "Metro", paymentMethod: "UPI", base: 400, spread: 100 } },
  { every: 4, offset: 2, t: { description: "Auto to office", category: "Transport", subCategory: "Uber/Ola", paymentMethod: "Cash", base: 90, spread: 90, tags: ["office"] } },
  { every: 7, offset: 3, t: { description: "Weekly groceries", category: "Food", subCategory: "Groceries", paymentMethod: "UPI", base: 900, spread: 700 } },
  { every: 5, offset: 1, t: { description: "Lunch at dhaba", category: "Food", subCategory: "Restaurant", paymentMethod: "Cash", base: 180, spread: 140 } },
  { every: 6, offset: 4, t: { description: "Food delivery", category: "Food", subCategory: "Delivery", paymentMethod: "UPI", base: 320, spread: 280, tags: ["weekend"] } },
  { every: 13, offset: 5, t: { description: "Movie night", category: "Entertainment", subCategory: "Movies", paymentMethod: "UPI", base: 350, spread: 400, tags: ["weekend"] } },
  { every: 17, offset: 8, t: { description: "Medicines", category: "Health", subCategory: "Medicine", paymentMethod: "UPI", base: 180, spread: 300 } },
  { every: 11, offset: 6, t: { description: "Petrol", category: "Transport", subCategory: "Fuel", paymentMethod: "Card", base: 500, spread: 300 } },
]

/** Day of month → bill. `recurring` bills carry the recurring flag. */
const MONTHLY: { day: number; t: Template; recurring: boolean }[] = [
  { day: 1, recurring: true, t: { description: "Rent", category: "Bills", subCategory: "Rent", paymentMethod: "Net Banking", base: 12000, spread: 0 } },
  { day: 3, recurring: true, t: { description: "Gym membership", category: "Health", subCategory: "Gym", paymentMethod: "Card", base: 1200, spread: 0 } },
  { day: 5, recurring: true, t: { description: "Wi-Fi bill", category: "Bills", subCategory: "Internet", paymentMethod: "UPI", base: 799, spread: 0 } },
  { day: 8, recurring: true, t: { description: "Mobile recharge", category: "Bills", subCategory: "Phone", paymentMethod: "UPI", base: 349, spread: 0 } },
  { day: 15, recurring: true, t: { description: "Streaming plan", category: "Entertainment", subCategory: "Streaming", paymentMethod: "Card", base: 499, spread: 0 } },
  { day: 12, recurring: false, t: { description: "Electricity bill", category: "Bills", subCategory: "Electricity", paymentMethod: "UPI", base: 1100, spread: 900 } },
]

/** One-offs, by days back from today. */
const ONE_OFF: { back: number; t: Template }[] = [
  { back: 2, t: { description: "Family dinner", category: "Food", subCategory: "Restaurant", paymentMethod: "Card", base: 2400, spread: 0, notes: "Mom's birthday" } },
  { back: 9, t: { description: "New kurta", category: "Shopping", subCategory: "Clothes", paymentMethod: "Card", base: 1499, spread: 0 } },
  { back: 24, t: { description: "Wireless earphones", category: "Shopping", subCategory: "Electronics", paymentMethod: "UPI", base: 2299, spread: 0 } },
  { back: 40, t: { description: "Festival sweets and gifts", category: "Shopping", subCategory: "Gifts", paymentMethod: "UPI", base: 1850, spread: 0, tags: ["festival"] } },
  { back: 47, t: { description: "Cricket match tickets", category: "Entertainment", subCategory: "Sports", paymentMethod: "UPI", base: 1200, spread: 0, location: "Guwahati" } },
  { back: 58, t: { description: "Online course", category: "Other", subCategory: "Education", paymentMethod: "Net Banking", base: 3499, spread: 0 } },
  { back: 66, t: { description: "Temple donation", category: "Other", subCategory: "Donation", paymentMethod: "Cash", base: 501, spread: 0 } },
  { back: 75, t: { description: "Doctor visit", category: "Health", subCategory: "Doctor", paymentMethod: "UPI", base: 600, spread: 0 } },
  { back: 83, t: { description: "Bedsheets", category: "Shopping", subCategory: "Home", paymentMethod: "Card", base: 1299, spread: 0 } },
]

export function demoExpenses(now: Date = new Date()): Expense[] {
  const out: Omit<Expense, "id">[] = []
  const add = ({ base, spread, ...rest }: Template, date: Date, salt: number, extra: Partial<Expense> = {}) => {
    // Stable "random" variation: a cheap hash of the date and the salt
    const wiggle = spread > 0 ? ((date.getDate() * 37 + date.getMonth() * 101 + salt * 13) % (spread + 1)) : 0
    out.push({ ...rest, ...extra, amount: base + wiggle, date: toDateKey(date) })
  }

  // The most recent mobile recharge is left out, so "Due now" always has one
  // small bill to show, whatever the day of the month
  let rechargeSkipped = false

  for (let back = 0; back < DEMO_DAYS; back++) {
    const day = addDays(now, -back)
    ROUTINE.forEach(({ every, offset, t }, i) => {
      if ((back + offset) % every === 0) add(t, day, i)
    })
    MONTHLY.forEach(({ day: dom, recurring, t }, i) => {
      if (day.getDate() !== dom) return
      if (t.description === "Mobile recharge" && !rechargeSkipped) {
        rechargeSkipped = true
        return
      }
      add(t, day, i, recurring ? { isRecurring: true, recurringFrequency: "monthly" } : {})
    })
    ONE_OFF.forEach(({ back: b, t }, i) => {
      if (b === back) add(t, day, i)
    })
  }

  // Stored lists are newest first
  return out
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((e, i) => ({ ...e, id: `${DEMO_ID_PREFIX}${String(i).padStart(3, "0")}` }))
}
