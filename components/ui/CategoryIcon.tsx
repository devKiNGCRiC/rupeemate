/**
 * CATEGORY ICON
 * A rounded tile in the category's banknote tint with its duotone icon.
 * Decorative: the category name is always written next to it.
 */

import {
  BusIcon,
  FilmSlateIcon,
  FirstAidKitIcon,
  ForkKnifeIcon,
  LightningIcon,
  PackageIcon,
  ShoppingBagIcon,
} from "@phosphor-icons/react/ssr"
import type { Icon } from "@phosphor-icons/react"
import type { CategoryColorKey } from "@/lib/palette"
import { categoryMeta } from "@/lib/expenses"
import { cn } from "@/lib/utils"

const ICONS: Record<CategoryColorKey, Icon> = {
  food: ForkKnifeIcon,
  transport: BusIcon,
  entertainment: FilmSlateIcon,
  shopping: ShoppingBagIcon,
  bills: LightningIcon,
  health: FirstAidKitIcon,
  other: PackageIcon,
}

// Full class names so Tailwind can see them.
const TILE: Record<CategoryColorKey, string> = {
  food: "bg-cat-food-tint text-cat-food",
  transport: "bg-cat-transport-tint text-cat-transport",
  entertainment: "bg-cat-entertainment-tint text-cat-entertainment",
  shopping: "bg-cat-shopping-tint text-cat-shopping",
  bills: "bg-cat-bills-tint text-cat-bills",
  health: "bg-cat-health-tint text-cat-health",
  other: "bg-cat-other-tint text-cat-other",
}

const SIZES = {
  sm: { box: "size-8 rounded-lg", icon: 18 },
  md: { box: "size-10 rounded-[10px]", icon: 22 },
  lg: { box: "size-12 rounded-xl", icon: 26 },
}

export function categoryIconFor(category: string): Icon {
  return ICONS[categoryMeta(category).colorKey]
}

/** CSS colour for bars and dots of this category. */
export function categoryColorVar(category: string): string {
  return `var(--color-cat-${categoryMeta(category).colorKey})`
}

/** Text colour class for this category. */
export function categoryTextClass(category: string): string {
  return TILE[categoryMeta(category).colorKey].split(" ")[1]
}

export default function CategoryIcon({
  category,
  size = "md",
  className,
}: {
  category: string
  size?: keyof typeof SIZES
  className?: string
}) {
  const key = categoryMeta(category).colorKey
  const Icon = ICONS[key]
  const s = SIZES[size]
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center", s.box, TILE[key], className)} aria-hidden="true">
      <Icon size={s.icon} weight="duotone" />
    </span>
  )
}
