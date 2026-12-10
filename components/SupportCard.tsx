"use client"

/**
 * SUPPORT CARD
 * Shown in Settings only when SUPPORT_UPI_ID is set in lib/support.ts.
 */

import { CopyIcon, HeartIcon } from "@phosphor-icons/react/ssr"
import Card from "@/components/ui/Card"
import Button, { buttonClass } from "@/components/ui/Button"
import { SUPPORT_UPI_ID, buildUpiLink } from "@/lib/support"

export default function SupportCard({ onCopied }: { onCopied: (ok: boolean) => void }) {
  const link = buildUpiLink(SUPPORT_UPI_ID, "RupeeMate")
  if (!link) return null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_UPI_ID)
      onCopied(true)
    } catch {
      onCopied(false)
    }
  }

  return (
    <Card as="section" aria-labelledby="support-heading">
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-saffron/15 text-saffron-text">
          <HeartIcon size={22} weight="duotone" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="support-heading" className="font-display text-lg font-semibold text-ink">Support RupeeMate</h2>
          <p className="mt-1 text-ink-muted">RupeeMate is free and has no ads. If it helps you, you can support it.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {/* Opens a UPI app on phones */}
            <a href={link} className={buttonClass("primary")}>Pay with UPI</a>
            <Button variant="secondary" onClick={copy}>
              <CopyIcon size={18} aria-hidden="true" />
              <span className="num font-medium">{SUPPORT_UPI_ID}</span>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
