import { expect, test } from "@playwright/test"
import { watchErrors } from "./helpers"

test("a new visitor can explore with sample data and remove it again", async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto("/dashboard")
  await expect(page.getByRole("heading", { name: "Nothing to show yet" })).toBeVisible()

  await page.getByRole("button", { name: "Try with sample data" }).click()
  await expect(page.getByText("You are looking at sample data.")).toBeVisible()
  await expect(page.getByText(/^Spent in /)).toBeVisible()
  await expect(page.getByRole("heading", { name: "Latest expenses" })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Insights" })).toBeVisible()

  // The latest mobile recharge is left out of the samples, so it is due; logging it clears it
  const due = page.getByRole("region", { name: "Due now" })
  await due.getByRole("button", { name: /^Log Mobile recharge/ }).click()
  await expect(page.getByText("Mobile recharge logged for today")).toBeVisible()
  await expect(due).toHaveCount(0)

  await page.getByRole("button", { name: "Remove sample data" }).click()
  // The recharge just logged was added by the person, so it stays
  await expect(page.getByText("You are looking at sample data.")).toHaveCount(0)
  await expect(page.getByRole("heading", { name: "Latest expenses" })).toBeVisible()
  await expect(page.getByText("Mobile recharge").first()).toBeVisible()
  errors.check()
})
