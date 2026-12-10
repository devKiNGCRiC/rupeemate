import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { CATEGORY_COLORS, PALETTE, contrastRatio } from "@/lib/palette"

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

describe("contrastRatio", () => {
  it("matches the WCAG reference values", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1)
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 1)
  })
})

describe("palette", () => {
  it("text pairs pass AA (4.5:1)", () => {
    const p = PALETTE
    const pairs: [string, string, string][] = [
      ["ink/paper", p.ink, p.paper],
      ["ink/surface", p.ink, p.surface],
      ["ink/sunken", p.ink, p.sunken],
      ["inkMuted/paper", p.inkMuted, p.paper],
      ["inkMuted/surface", p.inkMuted, p.surface],
      ["onSaffron/saffron", p.onSaffron, p.saffron],
      ["saffronText/surface", p.saffronText, p.surface],
      ["good/surface", p.good, p.surface],
      ["warnText/surface", p.warnText, p.surface],
      ["danger/surface", p.danger, p.surface],
      ["onInk/ink", p.onInk, p.ink],
      ["onInkMuted/ink", p.onInkMuted, p.ink],
    ]
    for (const [name, fg, bg] of pairs) {
      expect(contrastRatio(fg, bg), name).toBeGreaterThanOrEqual(4.5)
    }
  })

  it("interactive states pass AA", () => {
    const p = PALETTE
    // Focus ring is a UI part: 3:1 against every light background it sits on
    for (const bg of [p.paper, p.surface, p.sunken]) expect(contrastRatio(p.focus, bg), `focus/${bg}`).toBeGreaterThanOrEqual(3)
    // Focus ring on the navy sidebar uses plain saffron
    expect(contrastRatio(p.saffron, p.ink), "saffron/ink").toBeGreaterThanOrEqual(3)
    // Primary button text stays readable on hover and press
    expect(contrastRatio(p.onSaffron, p.saffronHover), "onSaffron/hover").toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(p.onSaffron, p.saffronActive), "onSaffron/active").toBeGreaterThanOrEqual(4.5)
    // Saffron text links on their hover background
    expect(contrastRatio(p.saffronText, p.saffronWash), "saffronText/wash").toBeGreaterThanOrEqual(4.5)
  })

  it("former hard-coded colours are tokens that pass AA", () => {
    const p = PALETTE
    expect(contrastRatio("#FFFFFF", p.dangerHover), "white/dangerHover").toBeGreaterThanOrEqual(4.5)
    for (const fg of [p.goodOnInk, p.warnOnInk, p.dangerOnInk]) expect(contrastRatio(fg, p.ink), `${fg}/ink`).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(p.inkMuted, p.goodWash), "inkMuted/goodWash").toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(p.placeholder, p.surface), "placeholder/surface").toBeGreaterThanOrEqual(4.5)
  })

  it("category colours pass 3:1 on their tint and on surface", () => {
    for (const [key, { fg, tint }] of Object.entries(CATEGORY_COLORS)) {
      expect(contrastRatio(fg, tint), `${key}/tint`).toBeGreaterThanOrEqual(3)
      expect(contrastRatio(fg, PALETTE.surface), `${key}/surface`).toBeGreaterThanOrEqual(3)
    }
  })

  it("globals.css matches palette", () => {
    const css = readFileSync("app/globals.css", "utf8").toLowerCase()
    for (const [role, hex] of Object.entries(PALETTE)) {
      expect(css, role).toContain(`--color-${kebab(role)}: ${hex.toLowerCase()}`)
    }
    for (const [key, { fg, tint }] of Object.entries(CATEGORY_COLORS)) {
      expect(css, key).toContain(`--color-cat-${key}: ${fg.toLowerCase()}`)
      expect(css, key).toContain(`--color-cat-${key}-tint: ${tint.toLowerCase()}`)
    }
  })
})
