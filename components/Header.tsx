"use client"

/**
 * HEADER
 * Phones: logo bar. Desktop: slim bar over the content with today's date and
 * the app's main action, Add expense.
 */

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { PlusIcon } from "@phosphor-icons/react/ssr"
import { ButtonLink } from "@/components/ui/Button"
import Logo from "@/components/ui/Logo"

const noop = () => () => {}
const todayLabel = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })

export default function Header() {
  // Read the date only in the browser so the static HTML never shows a stale day.
  const today = useSyncExternalStore(noop, todayLabel, () => "")

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="md:hidden" aria-label="RupeeMate home">
          <Logo />
        </Link>
        <p className="hidden text-sm font-medium text-ink-muted md:block">{today}</p>
        <ButtonLink href="/expenses#add-expense" className="hidden md:inline-flex">
          <PlusIcon size={18} weight="bold" aria-hidden="true" />
          Add expense
        </ButtonLink>
      </div>
    </header>
  )
}
