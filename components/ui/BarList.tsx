/**
 * BAR LIST
 * Horizontal proportional bars with a text label and value on every row, so the
 * numbers are readable without relying on bar length or colour alone.
 * Category rows pass their banknote colour; everything else is ink.
 */

import type { ReactNode } from "react"

export interface BarItem {
  key: string
  label: ReactNode
  /** Amount shown on the right, e.g. "₹1,200" */
  valueText: string
  /** Share shown after the amount, e.g. "24%" */
  shareText?: string
  /** 0..100 width of the bar */
  percent: number
  /** CSS colour of the bar; defaults to ink. */
  color?: string
}

export default function BarList({ items, label }: { items: BarItem[]; label: string }) {
  return (
    <ul className="space-y-4" aria-label={label}>
      {items.map((item) => (
        <li key={item.key}>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="min-w-0 truncate text-base font-medium text-ink">{item.label}</span>
            <span className="shrink-0 text-base">
              <span className="num text-ink">{item.valueText}</span>
              {item.shareText && <span className="num ml-2 font-medium text-ink-muted">{item.shareText}</span>}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.min(100, Math.max(0, item.percent))}%`, background: item.color ?? "var(--color-ink)" }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
