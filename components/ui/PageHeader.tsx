/**
 * PAGE HEADER
 * Plain ink title with the ledger rule underneath: a red margin line, as in a
 * bahi-khata, then a hairline across the page.
 */

import type { ReactNode } from "react"

export function LedgerRule({ className = "" }: { className?: string }) {
  return (
    <div className={`space-y-[3px] ${className}`} aria-hidden="true">
      <div className="flex h-px">
        <span className="w-12 bg-danger" />
        <span className="flex-1 bg-line" />
      </div>
      <div className="flex h-px">
        <span className="w-12 bg-danger" />
        <span className="flex-1 bg-line" />
      </div>
    </div>
  )
}

export default function PageHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: ReactNode
  action?: ReactNode
}) {
  return (
    <header className="mb-6 sm:mb-8">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-4">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">{title}</h1>
          {description && <p className="mt-1 text-base text-ink-muted">{description}</p>}
        </div>
        {action}
      </div>
      <LedgerRule />
    </header>
  )
}
