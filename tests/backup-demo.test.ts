import { describe, expect, it } from "vitest"
import { needsBackupReminder } from "@/lib/backup"
import { DEMO_ID_PREFIX, demoBudget, demoExpenses, isDemoExpense } from "@/lib/demo"
import { parseBudget, parseExpenses } from "@/lib/expenses"
import { dueRecurring, quickPicks } from "@/lib/insights"

describe("needsBackupReminder", () => {
  const now = new Date(2026, 11, 11)
  const daysAgo = (d: number) => new Date(2026, 11, 11 - d).toISOString()

  it("waits until there is enough data to lose", () => {
    expect(needsBackupReminder({ count: 9, lastBackup: null, snoozedUntil: null, now })).toBe(false)
    expect(needsBackupReminder({ count: 10, lastBackup: null, snoozedUntil: null, now })).toBe(true)
  })

  it("reminds again 30 days after the last backup", () => {
    expect(needsBackupReminder({ count: 50, lastBackup: daysAgo(29), snoozedUntil: null, now })).toBe(false)
    expect(needsBackupReminder({ count: 50, lastBackup: daysAgo(30), snoozedUntil: null, now })).toBe(true)
  })

  it("respects a snooze and ignores unreadable dates", () => {
    const later = new Date(2026, 11, 14).toISOString()
    expect(needsBackupReminder({ count: 50, lastBackup: null, snoozedUntil: later, now })).toBe(false)
    expect(needsBackupReminder({ count: 50, lastBackup: "garbage", snoozedUntil: "garbage", now })).toBe(true)
  })
})

describe("demo data", () => {
  const now = new Date(2026, 11, 11)
  const list = demoExpenses(now)

  it("is deterministic, valid and survives the storage parser", () => {
    expect(demoExpenses(now)).toEqual(list)
    expect(parseExpenses(JSON.stringify(list))).toEqual(list)
    expect(parseBudget(JSON.stringify(demoBudget))).toEqual(demoBudget)
  })

  it("fills the six-month analytics chart up to today and never the future", () => {
    const dates = list.map((e) => e.date).sort()
    expect(dates[0] <= "2026-07-01").toBe(true)
    expect(dates.at(-1)).toBe("2026-12-11")
    expect(list.length).toBeGreaterThan(80)
  })

  it("is marked so it can be removed without touching real expenses", () => {
    expect(list.every((e) => e.id.startsWith(DEMO_ID_PREFIX) && isDemoExpense(e))).toBe(true)
    expect(isDemoExpense({ id: "exp_1" })).toBe(false)
    expect(new Set(list.map((e) => e.id)).size).toBe(list.length)
  })

  it("always has a small bill due, whatever the day of the month, and pays the rent", () => {
    for (const day of [1, 2, 7, 8, 9, 28, 31]) {
      const at = new Date(2026, 11, day)
      expect(dueRecurring(demoExpenses(at), at).map((d) => d.expense.description), `day ${day}`).toEqual(["Mobile recharge"])
    }
  })

  it("shows off every feature: all categories, quick picks and a recurring bill that is due", () => {
    expect(new Set(list.map((e) => e.category)).size).toBe(7)
    expect(quickPicks(list, now).length).toBeGreaterThanOrEqual(3)
    expect(dueRecurring(list, now).length).toBeGreaterThanOrEqual(1)
  })
})
