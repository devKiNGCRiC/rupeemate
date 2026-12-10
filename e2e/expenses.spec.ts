import { expect, test } from "@playwright/test"
import { seedDemo, watchErrors } from "./helpers"

test("add, edit, delete and undo an expense", async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto("/expenses")
  const form = page.locator("#add-expense")

  await form.getByLabel(/^Amount/).fill("250")
  await form.getByLabel(/^Description/).fill("Samosa party")
  await form.getByRole("radio", { name: "Food" }).check()
  await form.getByRole("button", { name: /Add expense|Save/ }).click()
  await expect(page.getByText("Expense added")).toBeVisible()

  const list = page.getByRole("list", { name: "Expenses" })
  const row = list.getByRole("listitem").filter({ hasText: "Samosa party" })
  await expect(row).toContainText("₹250")

  await row.getByRole("button", { name: /^Edit/ }).click()
  await form.getByLabel(/^Amount/).fill("300")
  await form.getByRole("button", { name: /Save/ }).click()
  await expect(page.getByText("Expense updated")).toBeVisible()
  await expect(row).toContainText("₹300")

  await row.getByRole("button", { name: /^Delete/ }).click()
  await expect(row).toHaveCount(0)
  await page.getByRole("button", { name: "Undo" }).click()
  await expect(list.getByRole("listitem").filter({ hasText: "Samosa party" })).toContainText("₹300")

  // Saved for real: still there after a reload
  await page.reload()
  await expect(page.getByRole("list", { name: "Expenses" }).getByText("Samosa party")).toBeVisible()
  errors.check()
})

test("quick add fills the form from a frequent expense", async ({ page }) => {
  await seedDemo(page)
  await page.goto("/expenses")
  const form = page.locator("#add-expense")
  const quick = form.getByRole("group", { name: "Quick add" })
  await quick.getByRole("button", { name: /^Fill in Filter coffee/ }).click()
  await expect(form.getByLabel(/^Description/)).toHaveValue("Filter coffee")
  await expect(form.getByRole("radio", { name: "Food" })).toBeChecked()
  await expect(form.getByLabel(/^Amount/)).toBeFocused()
})

test("search narrows the list", async ({ page }) => {
  await seedDemo(page)
  await page.goto("/expenses")
  await page.getByRole("searchbox").fill("petrol")
  const items = page.getByRole("list", { name: "Expenses" }).getByRole("listitem")
  await expect(items.first()).toContainText("Petrol")
  for (const text of await items.allInnerTexts()) expect(text).toContain("Petrol")
})

test("a long list shows 50 at a time, and a new search starts again from the top", async ({ page }) => {
  await seedDemo(page)
  await page.goto("/expenses")
  const items = page.getByRole("list", { name: "Expenses" }).getByRole("listitem")
  await expect(items).toHaveCount(50)
  await page.getByRole("button", { name: "Show 50 more" }).click()
  await expect(items).toHaveCount(100)
  await page.getByRole("searchbox").fill("coffee")
  await expect(items).not.toHaveCount(100)
  expect(await items.count()).toBeLessThanOrEqual(50)
})
