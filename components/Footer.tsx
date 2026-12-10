/**
 * FOOTER
 */

import Link from "next/link"

export default function Footer() {
  return (
    <footer className="mb-20 border-t border-line md:mb-0">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-ink-muted sm:px-6 lg:px-8">
        <p>RupeeMate · Free, private, made in India</p>
        <nav aria-label="Footer" className="flex gap-4">
          <Link href="/privacy" className="hover:text-ink hover:underline">Privacy</Link>
          <Link href="/settings" className="hover:text-ink hover:underline">Export &amp; backup</Link>
        </nav>
      </div>
    </footer>
  )
}
