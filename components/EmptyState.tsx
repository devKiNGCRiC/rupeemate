/**
 * EMPTY STATE
 * Shown when a page has nothing to show yet, and for not-found / unavailable pages.
 */

import type { Icon } from "@phosphor-icons/react"
import type { ReactNode } from "react"

export default function EmptyState({
  icon: IconComp,
  title,
  text,
  action,
}: {
  icon: Icon
  title: string
  text: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="mx-auto max-w-md py-12 text-center">
      <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-sunken text-ink">
        <IconComp size={30} weight="duotone" aria-hidden="true" />
      </div>
      <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>
      <div className="mt-2 text-base leading-relaxed text-ink-muted">{text}</div>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  )
}
