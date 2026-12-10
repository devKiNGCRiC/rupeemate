import { existsSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

describe("app structure", () => {
  it("puts the next/font variables on <html> so :root theme tokens can resolve them", () => {
    const layout = readFileSync("app/layout.tsx", "utf8")
    const html = layout.match(/<html[^>]*>/)?.[0] ?? ""
    expect(html).toContain("anek.variable")
    expect(html).toContain("plex.variable")
  })

  it("defines the display font token used by the font-display utility", () => {
    const css = readFileSync("app/globals.css", "utf8")
    expect(css).toMatch(/--font-display:\s*var\(--font-anek\)/)
  })

  it("renders app-page errors inside the app shell", () => {
    expect(existsSync("app/(app)/error.tsx")).toBe(true)
  })
})
