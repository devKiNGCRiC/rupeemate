import { expect, test } from "@playwright/test"
import { isMobile, seedDemo, watchErrors } from "./helpers"

const PAGES = [
  ["/dashboard", "Dashboard"],
  ["/expenses", "Expenses"],
  ["/analytics", "Analytics"],
  ["/categories", "Categories"],
  ["/budget", "Budget"],
  ["/settings", "Settings"],
  ["/privacy", "Privacy"],
] as const

for (const [path, title] of PAGES) {
  test(`${title} renders with data, without errors or sideways scrolling`, async ({ page }) => {
    const errors = watchErrors(page)
    await seedDemo(page)
    await page.goto(path)
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible()
    await expect(page.getByText(/^Loading/)).toHaveCount(0)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    errors.check()
  })
}

test("the phone More sheet opens, navigates and closes", async ({ page }) => {
  test.skip(!isMobile(page), "phones only")
  await seedDemo(page)
  await page.goto("/dashboard")
  await page.getByRole("button", { name: "More" }).click()
  const sheet = page.getByRole("dialog", { name: "More" })
  await expect(sheet).toBeVisible()
  await sheet.getByRole("link", { name: "Budget" }).click()
  await expect(page).toHaveURL(/\/budget$/)
  await expect(sheet).toBeHidden()
})

test("the backup reminder offers a download and can be snoozed", async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("seeded")) return
    sessionStorage.setItem("seeded", "1")
    const list = Array.from({ length: 12 }, (_, i) => ({ id: `exp_${i}`, amount: 100 + i, category: "Food", date: new Date().toISOString().slice(0, 10), description: `Meal ${i}` }))
    localStorage.setItem("rupeemate_expenses_v1", JSON.stringify(list))
  })
  await page.goto("/dashboard")
  const card = page.getByRole("region", { name: "Back up your expenses" })
  await expect(card).toBeVisible()
  const download = page.waitForEvent("download")
  await card.getByRole("button", { name: "Download backup" }).click()
  expect((await download).suggestedFilename()).toMatch(/^rupeemate-backup-\d{4}-\d{2}-\d{2}\.json$/)
  await expect(card).toHaveCount(0)
})
