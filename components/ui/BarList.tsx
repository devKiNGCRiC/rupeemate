/**
 * BAR LIST
 * Horizontal proportional bars with a text label and value on every row, so the
 * numbers are readable without relying on bar length or colour alone.
 * All bars are brand cyan: colour in this app is reserved for budget status.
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
}

export default function BarList({ items, label }: { items: BarItem[]; label: string }) {
  return (
    <ul className="space-y-4" aria-label={label}>
      {items.map((item) => (
        <li key={item.key}>
          <div className="flex items-baseline justify-between gap-3 mb-1.5">
            <span className="font-rajdhani text-base text-cyan-50 font-medium truncate">{item.label}</span>
            <span className="shrink-0 font-rajdhani text-base">
              <span className="num text-white">{item.valueText}</span>
              {item.shareText && <span className="num text-cyan-100/65 ml-2 font-medium">{item.shareText}</span>}
            </span>
          </div>
          <div className="h-2 bg-black/40 rounded-full overflow-hidden" aria-hidden="true">
            <div
              className="h-full rounded-full bg-cyan-400"
              style={{ width: `${Math.min(100, Math.max(0, item.percent))}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
