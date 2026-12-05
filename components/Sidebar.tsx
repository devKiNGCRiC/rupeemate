/**
 * SIDEBAR COMPONENT
 * Navigation sidebar with menu items and a live monthly-budget summary
 */

"use client"

import { useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Wallet,
  PieChart,
  Tag,
  Settings,
  X,
  TrendingUp,
  Home,
  HardDrive,
} from "lucide-react"
import { useAppData } from "@/components/AppDataProvider"
import { budgetStatus, budgetUsage, dashboardStats, formatINR } from "@/lib/expenses"
import { STATUS_STYLES } from "@/components/ui/status"

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()
  const { ready, expenses, budget } = useAppData()

  // Close the mobile drawer with Escape
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [isOpen, onClose])

  const menuItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Wallet, label: "Expenses", href: "/expenses" },
    { icon: PieChart, label: "Analytics", href: "/analytics" },
    { icon: Tag, label: "Categories", href: "/categories" },
    { icon: TrendingUp, label: "Budget", href: "/budget" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ]

  const spent = ready ? dashboardStats(expenses).thisMonth : 0
  const usage = budgetUsage(spent, budget.monthly)
  const percent = usage === null ? 0 : Math.min(100, Math.round(usage * 100))
  const status = STATUS_STYLES[budgetStatus(spent, budget.monthly)]

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-md z-40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        id="app-sidebar"
        className={`
          fixed top-16 left-0 bottom-0 w-64 z-40
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
          backdrop-blur-xl bg-black/70 border-r border-cyan-400/15
          overflow-y-auto
        `}
      >
        {/* Close button (mobile only) */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 w-11 h-11 flex items-center justify-center rounded-lg border border-cyan-400/30 hover:bg-cyan-400/10 md:hidden transition-colors cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5 text-cyan-200" aria-hidden="true" />
        </button>

        {/* Menu Items */}
        <nav className="p-4 space-y-1 mt-14 md:mt-2" aria-label="Main">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={`
                  relative flex items-center gap-3 px-4 py-3 rounded-xl
                  font-rajdhani font-semibold text-base
                  transition-all duration-300 group
                  ${isActive
                    ? 'bg-cyan-400/10 border border-cyan-400/50 text-cyan-300'
                    : 'border border-transparent text-cyan-100/80 hover:bg-cyan-400/5 hover:text-cyan-100'
                  }
                `}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-cyan-400" />
                )}
                <Icon className="w-5 h-5" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Monthly budget summary (real data) */}
        <div className="px-4 mt-6">
          <div className="glass-card p-4 rounded-xl border border-cyan-400/20">
            <div className="flex items-center justify-between mb-2">
              <p className="font-rajdhani font-semibold text-sm text-cyan-100">This month&apos;s budget</p>
              {usage !== null && (
                <span className={`num text-sm ${status.text}`}>
                  {Math.round(usage * 100)}%
                </span>
              )}
            </div>
            {usage !== null ? (
              <>
                <div
                  className="h-2 rounded-full bg-black/40 overflow-hidden"
                  role="progressbar"
                  aria-label="Monthly budget used"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                >
                  <div
                    className={`h-full rounded-full ${status.bar}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="mt-2 text-sm font-rajdhani text-cyan-100/75">
                  <span className="num text-cyan-50">{formatINR(spent)}</span> of {formatINR(budget.monthly)} spent
                </p>
              </>
            ) : (
              <p className="text-sm font-rajdhani text-cyan-100/75">
                No budget set yet.{" "}
                <Link href="/budget" onClick={onClose} className="text-cyan-300 underline underline-offset-2">
                  Set one
                </Link>
              </p>
            )}
          </div>
        </div>

        {/* Storage note */}
        <div className="px-4 mt-4 pb-6">
          <div className="glass-card p-4 rounded-xl border border-cyan-400/15">
            <div className="flex items-start gap-3">
              <HardDrive className="w-4 h-4 text-cyan-300 mt-0.5 shrink-0" aria-hidden="true" />
              <p className="font-rajdhani text-sm text-cyan-100/75 leading-relaxed">
                Your data is saved only in this browser.{" "}
                <Link href="/settings" onClick={onClose} className="text-cyan-300 underline underline-offset-2">
                  Back it up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
