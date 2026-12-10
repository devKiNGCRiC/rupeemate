/**
 * RECEIPTS PAGE (not available yet)
 * Receipt scanning needs file storage and text recognition, which this
 * browser-only version does not have yet.
 */

import type { Metadata } from "next"
import { ReceiptIcon } from "@phosphor-icons/react/ssr"
import PageShell from "@/components/PageShell"
import EmptyState from "@/components/EmptyState"
import { ButtonLink } from "@/components/ui/Button"

export const metadata: Metadata = { title: "Receipts" }

export default function ReceiptsPage() {
  return (
    <PageShell title="Receipts" description="Attaching and scanning receipts">
      <EmptyState
        icon={ReceiptIcon}
        title="Not available yet"
        text="Receipt attachments and scanning are planned, but they need secure file storage that this browser-only version does not have. Your expenses are not affected."
        action={<ButtonLink href="/expenses">Back to expenses</ButtonLink>}
      />
    </PageShell>
  )
}
