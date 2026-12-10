import { readdirSync, readFileSync, statSync } from "node:fs"
import { describe, expect, it } from "vitest"
import manifest from "@/app/manifest"
import { PALETTE } from "@/lib/palette"

describe("web app manifest", () => {
  const m = manifest()

  it("opens the dashboard as a standalone app in the brand colours", () => {
    expect(m).toMatchObject({ name: "RupeeMate", short_name: "RupeeMate", start_url: "/dashboard", display: "standalone" })
    expect(m.theme_color).toBe(PALETTE.paper)
    expect(m.background_color).toBe(PALETTE.paper)
  })

  it("has install icons, including a maskable one", () => {
    const icons = m.icons ?? []
    expect(icons.map((i) => i.sizes)).toEqual(expect.arrayContaining(["192x192", "512x512"]))
    expect(icons.some((i) => i.purpose === "maskable")).toBe(true)
    for (const i of icons) expect(statSync(`public${i.src}`).isFile()).toBe(true)
  })
})

describe("service worker", () => {
  const sw = readFileSync("public/sw.js", "utf8")

  it("precaches every app page so each one opens offline", () => {
    const pages = readdirSync("app/(app)", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
    expect(pages.length).toBeGreaterThan(5)
    for (const page of ["/", ...pages.map((p) => `/${p}`)]) expect(sw, page).toContain(`"${page}"`)
  })

  it("is never served from the HTTP cache, so updates reach people", () => {
    const headers = readFileSync("public/_headers", "utf8")
    expect(headers).toMatch(/\/sw\.js\s*\n\s+Cache-Control:\s*no-cache/)
  })
})
