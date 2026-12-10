import { expect, test } from "@playwright/test"
import { seedDemo } from "./helpers"

test("the installed app opens offline with its data", async ({ page, context }) => {
  await seedDemo(page)
  await page.goto("/dashboard")
  // Wait until the service worker has installed (precached every page) and controls this page
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller) await new Promise((r) => navigator.serviceWorker.addEventListener("controllerchange", r, { once: true }))
  })

  await context.setOffline(true)
  await page.goto("/budget")
  await expect(page.getByRole("heading", { level: 1, name: "Budget" })).toBeVisible()
  await page.goto("/expenses")
  await expect(page.getByRole("list", { name: "Expenses" }).getByText("Filter coffee").first()).toBeVisible()
  await context.setOffline(false)
})

test("the manifest makes the app installable", async ({ request }) => {
  const res = await request.get("/manifest.webmanifest")
  expect(res.ok()).toBe(true)
  const m = await res.json()
  expect(m.start_url).toBe("/dashboard")
  for (const icon of m.icons) expect((await request.get(icon.src)).ok(), icon.src).toBe(true)
})
