import {
  ChartBarIcon,
  GearSixIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  SquaresFourIcon,
  TagIcon,
  TargetIcon,
} from "@phosphor-icons/react/ssr"
import type { Icon } from "@phosphor-icons/react"

export interface NavItem {
  href: string
  label: string
  icon: Icon
}

/** Main navigation, in sidebar order. Home is reached through the logo. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: SquaresFourIcon },
  { href: "/expenses", label: "Expenses", icon: ReceiptIcon },
  { href: "/analytics", label: "Analytics", icon: ChartBarIcon },
  { href: "/budget", label: "Budget", icon: TargetIcon },
  { href: "/categories", label: "Categories", icon: TagIcon },
  { href: "/settings", label: "Settings", icon: GearSixIcon },
]

/** Shown in the mobile bottom bar; the rest go in the More sheet. */
export const BOTTOM_ITEMS = ["/dashboard", "/expenses", "/analytics"]

export const MORE_ITEMS: NavItem[] = [
  ...NAV_ITEMS.filter((i) => !BOTTOM_ITEMS.includes(i.href)),
  { href: "/privacy", label: "Privacy", icon: ShieldCheckIcon },
]
