import { describe, expect, it } from "vitest"
import { biggestChange, budgetForecast, dueRecurring, nextOccurrence, quickPicks } from "@/lib/insights"
import type { Expense } from "@/lib/expenses"

let n = 0
const e = (date: string, amount: number, description: string, category = "Food", extra: Partial<Expense> = {}): Expense => ({
  id: `t_${n++}`,
  date,
  amount,
  description,
  category,
  ...extra,
})

describe("quickPicks", () => {
  const now = new Date(2026, 11, 11)

  it("suggests expenses logged at least twice, most frequent first, with the latest amount", () => {
    const list = [
      e("2026-12-10", 190, "Coffee"),
      e("2026-12-08", 180, "coffee "),
      e("2026-12-01", 170, "Coffee"),
      e("2026-12-09", 440, "Metro card", "Transport"),
      e("2026-12-02", 420, "Metro card", "Transport"),
      e("2026-12-05", 999, "Kurta", "Shopping"),
    ]
    const picks = quickPicks(list, now)
    expect(picks.map((p) => p.description)).toEqual(["Coffee", "Metro card"])
    expect(picks[0]).toMatchObject({ amount: 190, category: "Food" })
  })

  it("ignores expenses older than 90 days and respects the limit", () => {
    const old = [e("2026-08-01", 50, "Chai"), e("2026-08-02", 50, "Chai")]
    expect(quickPicks(old, now)).toEqual([])
    const many = ["A", "B", "C"].flatMap((d) => [e("2026-12-01", 10, d), e("2026-12-02", 10, d)])
    expect(quickPicks(many, now, 2)).toHaveLength(2)
  })

  it("keeps the same description in different categories apart", () => {
    const list = [e("2026-12-01", 100, "Gift", "Shopping"), e("2026-12-02", 100, "Gift", "Other")]
    expect(quickPicks(list, now)).toEqual([])
  })
})

describe("nextOccurrence", () => {
  it("adds the period, clamping monthly and yearly dates to the end of a short month", () => {
    expect(nextOccurrence("2026-12-11", "daily")).toBe("2026-12-12")
    expect(nextOccurrence("2026-12-11", "weekly")).toBe("2026-12-18")
    expect(nextOccurrence("2026-01-31", "monthly")).toBe("2026-02-28")
    expect(nextOccurrence("2026-12-15", "monthly")).toBe("2027-01-15")
    expect(nextOccurrence("2024-02-29", "yearly")).toBe("2025-02-28")
  })

  it("treats an unknown frequency as monthly", () => {
    expect(nextOccurrence("2026-03-05", "fortnightly")).toBe("2026-04-05")
  })
})

describe("dueRecurring", () => {
  const now = new Date(2026, 11, 11)

  it("lists recurring expenses whose next date has come, using the latest entry", () => {
    const list = [
      e("2026-11-01", 12000, "Rent", "Bills", { isRecurring: true, recurringFrequency: "monthly" }),
      e("2026-10-01", 12000, "Rent", "Bills", { isRecurring: true, recurringFrequency: "monthly" }),
      e("2026-11-20", 799, "Wi-Fi", "Bills", { isRecurring: true, recurringFrequency: "monthly" }),
      e("2026-12-01", 999, "Gym", "Health", { isRecurring: true, recurringFrequency: "monthly" }),
      e("2026-12-05", 150, "Coffee"),
    ]
    const due = dueRecurring(list, now)
    expect(due.map((d) => [d.expense.description, d.dueDate])).toEqual([["Rent", "2026-12-01"]])
  })

  it("is not due again once this period's entry exists, even if not marked recurring", () => {
    const list = [
      e("2026-11-01", 12000, "Rent", "Bills", { isRecurring: true, recurringFrequency: "monthly" }),
      e("2026-12-02", 12000, "rent", "Bills"),
    ]
    expect(dueRecurring(list, now)).toEqual([])
  })

  it("drops a bill that stopped long ago instead of nagging forever", () => {
    const list = [e("2026-06-01", 499, "Old streaming plan", "Entertainment", { isRecurring: true, recurringFrequency: "monthly" })]
    expect(dueRecurring(list, now)).toEqual([])
  })
})

describe("budgetForecast", () => {
  it("projects the month at the current pace and finds the day the limit is crossed", () => {
    // 10 days, ₹6,000 spent → ₹600/day → ₹18,600 for 31 days; ₹15,000 is passed on day 25
    const f = budgetForecast(6000, 15000, new Date(2026, 11, 10))
    expect(f).toEqual({ projected: 18600, crossesOn: "2026-12-25", over: false })
  })

  it("has no crossing day when the pace stays under the limit", () => {
    expect(budgetForecast(3000, 15000, new Date(2026, 11, 10))).toEqual({ projected: 9300, crossesOn: null, over: false })
  })

  it("counts fixed recurring bills once instead of projecting them as a daily pace", () => {
    // ₹12,000 rent + ₹3,000 day-to-day over 10 days → ₹300/day → 12,000 + 9,300
    const f = budgetForecast(15000, 30000, new Date(2026, 11, 10), 12000)
    expect(f).toEqual({ projected: 21300, crossesOn: null, over: false })
    // ₹18,000 left after rent at ₹800/day runs out on day 23
    expect(budgetForecast(20000, 30000, new Date(2026, 11, 10), 12000)?.crossesOn).toBe("2026-12-23")
  })

  it("reports an already-crossed limit", () => {
    expect(budgetForecast(16000, 15000, new Date(2026, 11, 20))?.over).toBe(true)
  })

  it("stays quiet without a limit, without spending, or in the first 4 days", () => {
    expect(budgetForecast(5000, 0, new Date(2026, 11, 10))).toBeNull()
    expect(budgetForecast(0, 15000, new Date(2026, 11, 10))).toBeNull()
    expect(budgetForecast(5000, 15000, new Date(2026, 11, 4))).toBeNull()
  })
})

describe("biggestChange", () => {
  const now = new Date(2026, 11, 11)

  it("compares this month so far with the same days of last month", () => {
    const list = [
      e("2026-12-03", 3000, "Dinner", "Food"),
      e("2026-11-03", 1000, "Dinner", "Food"),
      e("2026-11-25", 9000, "Late last month, not compared", "Food"),
      e("2026-12-04", 500, "Metro", "Transport"),
      e("2026-11-04", 450, "Metro", "Transport"),
    ]
    expect(biggestChange(list, now)).toEqual({ category: "Food", current: 3000, previous: 1000, percent: 200 })
  })

  it("ignores small changes and categories that are new this month", () => {
    const list = [e("2026-12-03", 1100, "A", "Food"), e("2026-11-03", 1000, "A", "Food"), e("2026-12-03", 5000, "B", "Shopping")]
    expect(biggestChange(list, now)).toBeNull()
  })

  it("reports drops too", () => {
    const list = [e("2026-12-03", 400, "A", "Food"), e("2026-11-03", 2000, "A", "Food")]
    expect(biggestChange(list, now)).toEqual({ category: "Food", current: 400, previous: 2000, percent: -80 })
  })
})
