/**
 * PAGE SHELL
 * Content width and the page header with its ledger rule.
 */

import type { ReactNode } from "react"
import PageHeader from "@/components/ui/PageHeader"

export default function PageShell({
  title,
  description,
  action,
  children,
}: {
  title: string
  description?: ReactNode
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <PageHeader title={title} description={description} action={action} />
      {children}
    </div>
  )
}
