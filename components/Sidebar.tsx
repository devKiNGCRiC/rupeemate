"use client"

/**
 * SIDEBAR (desktop)
 * Navy ink panel: logo, navigation, live budget summary, storage note.
 * On phones the BottomNav takes its place.
 */

import Link from "next/link"
import { usePathname } from "next/navigation"
import { HardDrivesIcon } from "@phosphor-icons/react/ssr"
import { NAV_ITEMS } from "@/components/nav"
import BudgetSummary from "@/components/BudgetSummary"
import Logo from "@/components/ui/Logo"
import { cn } from "@/lib/utils"

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-y-auto bg-ink text-on-ink md:flex [&_:focus-visible]:outline-saffron">
      <Link href="/" className="flex h-16 shrink-0 items-center px-5" aria-label="RupeeMate home">
        <Logo onDark />
      </Link>

      <nav className="mt-2 space-y-0.5 px-3" aria-label="Main">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 items-center gap-3 rounded-[var(--radius-control)] px-3 text-base font-medium transition-colors duration-150",
                active ? "bg-white/10 text-on-ink" : "text-on-ink-muted hover:bg-white/5 hover:text-on-ink",
              )}
            >
              {active && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-saffron" aria-hidden="true" />}
              <Icon size={20} weight={active ? "fill" : "regular"} aria-hidden="true" />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto space-y-3 p-4">
        <BudgetSummary onDark />
        <p className="flex items-start gap-2 px-1 text-sm text-on-ink-muted">
          <HardDrivesIcon size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Saved only in this browser.{" "}
            <Link href="/settings" className="font-semibold text-saffron underline underline-offset-2">
              Back up
            </Link>
          </span>
        </p>
      </div>
    </aside>
  )
}
