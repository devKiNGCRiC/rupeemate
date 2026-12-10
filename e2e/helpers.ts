import { expect, type Page } from "@playwright/test"
import { demoBudget, demoExpenses } from "../lib/demo"

/** Start the page with the sample data already saved, as a returning user would. */
export async function seedDemo(page: Page) {
  await page.addInitScript(
    ([expenses, budget]) => {
      if (sessionStorage.getItem("seeded")) return
      sessionStorage.setItem("seeded", "1")
      localStorage.setItem("rupeemate_expenses_v1", JSON.stringify(expenses))
      localStorage.setItem("rupeemate_budget_v1", JSON.stringify(budget))
      // Keep the backup reminder out of the way unless a test wants it
      localStorage.setItem("rupeemate_last_backup_v1", new Date().toISOString())
    },
    [demoExpenses(new Date()), demoBudget] as const,
  )
}

/** Collect uncaught errors; a page that throws fails the test. */
export function watchErrors(page: Page) {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("console", (m) => {
    // Resource 404s are reported separately by the browser; only script errors count here
    if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) errors.push(m.text())
  })
  return { check: () => expect(errors, errors.join("\n")).toEqual([]) }
}

export const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1280) < 768
