/**
 * CARD
 * White surface on paper, hairline border. Borders over shadows.
 */

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export default function Card({
  as: Tag = "div",
  padded = true,
  className,
  children,
  ...rest
}: {
  as?: "section" | "div" | "article" | "li"
  padded?: boolean
  className?: string
  children: ReactNode
  "aria-labelledby"?: string
  id?: string
}) {
  return (
    <Tag className={cn("rounded-[var(--radius-card)] border border-line bg-surface", padded && "p-5 sm:p-6", className)} {...rest}>
      {children}
    </Tag>
  )
}

export function CardTitle({ id, children, action }: { id?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 id={id} className="font-display text-lg font-semibold text-ink">
        {children}
      </h2>
      {action}
    </div>
  )
}
