"use client"

/**
 * MORE SHEET (phones)
 * Bottom sheet with the pages that do not fit in the bottom bar.
 * Uses <dialog>.showModal(): the browser traps focus, closes on Escape and
 * returns focus to the More button.
 */

import Link from "next/link"
import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { XIcon } from "@phosphor-icons/react/ssr"
import { MORE_ITEMS } from "@/components/nav"
import BudgetSummary from "@/components/BudgetSummary"
import { IconButton } from "@/components/ui/Button"
import { cn } from "@/lib/utils"

export default function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // The sheet is for phones. If the window widens to the desktop layout while it
  // is open (rotation, resize), close it so a modal never sits on a page with no
  // way to see it, which would leave everything behind it inert.
  useEffect(() => {
    if (!open) return
    const wide = window.matchMedia("(min-width: 48rem)")
    const check = () => {
      if (wide.matches) onClose()
    }
    check()
    wide.addEventListener("change", check)
    return () => wide.removeEventListener("change", check)
  }, [open, onClose])

  return (
    <dialog
      ref={ref}
      aria-labelledby="more-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-t-2xl border-t border-line bg-paper p-0 text-ink shadow-[0_-8px_30px_rgba(26,35,64,0.18)] backdrop:bg-ink/40"
    >
      <div className="px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="more-title" className="font-display text-lg font-semibold">More</h2>
          <IconButton label="Close" onClick={onClose}>
            <XIcon size={20} aria-hidden="true" />
          </IconButton>
        </div>
        <ul className="mb-4 grid grid-cols-2 gap-2">
          {MORE_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center gap-3 rounded-[var(--radius-control)] border px-3 font-medium",
                    active ? "border-saffron bg-surface" : "border-line bg-surface hover:border-ink/30",
                  )}
                >
                  <Icon size={20} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
        <BudgetSummary onNavigate={onClose} />
      </div>
    </dialog>
  )
}
