/**
 * PALETTE
 * The design tokens as data, mirrored in app/globals.css (@theme). Kept here so
 * tests can check contrast and that the CSS has not drifted.
 *
 * Roles: paper/surface/sunken/line = backgrounds, ink = text, saffron = action,
 * good/warn/danger = budget status only. Category colours come from Indian
 * banknotes and appear only next to a category.
 */

export const PALETTE = {
  paper: "#FAF6EF",
  surface: "#FFFFFF",
  sunken: "#F2ECE2",
  line: "#E4DBCC",
  ink: "#1A2340",
  inkMuted: "#5B6178",
  onInk: "#FAF6EF",
  onInkMuted: "#B8BDD0",
  saffron: "#E8731C",
  onSaffron: "#1A2340",
  saffronText: "#B4500A",
  /* Interactive states. Hover and press go lighter so the navy label keeps AA. */
  saffronHover: "#F0883A",
  saffronActive: "#F39550",
  saffronWash: "#FDF0E3",
  /* Focus ring on light backgrounds (saffron itself is only 2.8:1 on paper) */
  focus: "#B4500A",
  good: "#13803A",
  warn: "#C98A00",
  warnText: "#8A5E00",
  danger: "#C8102E",
  dangerHover: "#A90D26",
  /* Status hues for the navy sidebar, where the light-theme ones are too dark */
  goodOnInk: "#7FD39A",
  warnOnInk: "#F2C14E",
  dangerOnInk: "#FF8A9A",
  /* Pale green panel ("your data stays here") */
  goodWash: "#F3F8F4",
  /* Input placeholders: lighter than inkMuted, still AA on white */
  placeholder: "#6E7389",
} as const

export type CategoryColorKey = "food" | "transport" | "entertainment" | "shopping" | "bills" | "health" | "other"

/** fg = icon / bar colour, tint = fg at 12% over white (tile background). */
export const CATEGORY_COLORS: Record<CategoryColorKey, { fg: string; tint: string }> = {
  food: { fg: "#B86E00", tint: "#F6EEE0" }, // ₹200, yellow-orange
  transport: { fg: "#0072B0", tint: "#E0EEF6" }, // ₹50, fluorescent blue
  entertainment: { fg: "#7559B0", tint: "#EEEBF6" }, // ₹100, lavender
  shopping: { fg: "#B5307A", tint: "#F6E6EF" }, // ₹2000, magenta
  bills: { fg: "#7B4A2A", tint: "#EFE9E5" }, // ₹10, chocolate brown
  health: { fg: "#0E7C7B", tint: "#E2EFEF" }, // ₹20, shifted to teal so it does not read as "good"
  other: { fg: "#686860", tint: "#EDEDEC" }, // ₹500, stone grey
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2 contrast ratio between two #RRGGBB colours (1..21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}
