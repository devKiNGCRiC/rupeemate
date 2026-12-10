/**
 * PRIVACY PAGE
 * A plain description of what this app does with your data. Keep it in sync
 * with the code: if a backend, analytics or accounts are ever added, update it.
 */

import type { Metadata } from "next"
import Link from "next/link"
import PageShell from "@/components/PageShell"
import Card from "@/components/ui/Card"

export const metadata: Metadata = { title: "Privacy" }

export default function PrivacyPage() {
  return (
    <PageShell title="Privacy" description="What RupeeMate does with your data">
      <Card className="max-w-3xl space-y-6 leading-relaxed text-ink-muted">
        <section>
          <h2 className="mb-1 font-display text-lg font-semibold text-ink">Your expenses stay on your device</h2>
          <p>
            Everything you enter (expenses, notes, budgets) is saved in your browser&apos;s local storage.
            It is not sent to a server, and there is no account or login.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-display text-lg font-semibold text-ink">No tracking</h2>
          <p>
            This site does not use analytics, advertising or tracking scripts, and it sets no cookies.
            Fonts are served from the site itself.
          </p>
        </section>

        <section>
          <h2 className="mb-1 font-display text-lg font-semibold text-ink">What that means for you</h2>
          <ul className="list-disc space-y-1 pl-6 marker:text-saffron">
            <li>Your data is not available on other devices or browsers.</li>
            <li>Clearing your browser&apos;s site data, or using a private window, deletes it.</li>
            <li>
              Anyone who can use this browser profile can see it. Do not use a shared computer for sensitive records.
            </li>
            <li>
              Use <Link href="/settings" className="font-semibold text-saffron-text underline underline-offset-2">Settings</Link> to download a backup,
              export to a spreadsheet, or delete everything.
            </li>
          </ul>
        </section>
      </Card>
    </PageShell>
  )
}
