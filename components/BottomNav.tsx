"use client"

/**
 * BOTTOM NAV (phones)
 * Dashboard · Expenses · [Add] · Analytics · More
 */

import Link from "next/link"
import { useState } from "react"
import { usePathname } from "next/navigation"
import { DotsThreeOutlineIcon, PlusIcon } from "@phosphor-icons/react/ssr"
import { BOTTOM_ITEMS, MORE_ITEMS, NAV_ITEMS } from "@/components/nav"
import MoreSheet from "@/components/MoreSheet"
import { cn } from "@/lib/utils"

const tab = "flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium"

export default function BottomNav() {
  const pathname = usePathname()
  const [moreOpen, setMoreOpen] = useState(false)
  const items = NAV_ITEMS.filter((i) => BOTTOM_ITEMS.includes(i.href))
  const moreActive = MORE_ITEMS.some((i) => i.href === pathname)

  const link = ({ href, label, icon: Icon }: (typeof items)[number]) => {
    const active = pathname === href
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn(tab, active ? "text-saffron-text" : "text-ink-muted")}>
        <Icon size={24} weight={active ? "fill" : "regular"} aria-hidden="true" />
        {label}
      </Link>
    )
  }

  return (
    <>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-end px-2">
          {items.slice(0, 2).map(link)}
          <div className="flex justify-center">
            <Link
              href="/expenses#add-expense"
              aria-label="Add expense"
              className="-mt-5 flex size-14 items-center justify-center rounded-full bg-saffron text-on-saffron shadow-[0_4px_14px_rgba(232,115,28,0.45)] ring-4 ring-paper"
            >
              <PlusIcon size={26} weight="bold" aria-hidden="true" />
            </Link>
          </div>
          {items.slice(2).map(link)}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            className={cn(tab, moreActive ? "text-saffron-text" : "text-ink-muted")}
          >
            <DotsThreeOutlineIcon size={24} weight={moreActive ? "fill" : "regular"} aria-hidden="true" />
            More
          </button>
        </div>
      </nav>
      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  )
}
