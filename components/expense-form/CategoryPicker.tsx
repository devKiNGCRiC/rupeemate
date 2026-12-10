"use client"

/**
 * CATEGORY PICKER
 * Native radio buttons drawn as tiles, so arrow keys and screen readers work
 * as expected. The chosen tile takes its banknote colour.
 */

import { useId } from "react"
import CategoryIcon, { categoryColorVar } from "@/components/ui/CategoryIcon"
import { CATEGORIES } from "@/lib/expenses"
import { cn } from "@/lib/utils"
import { labelClass, requiredMark } from "@/components/ui/form"

export default function CategoryPicker({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  const name = useId()
  return (
    <fieldset>
      <legend className={labelClass}>
        Category <span className={requiredMark} aria-hidden="true">*</span>
      </legend>
      <div className="grid grid-cols-4 gap-2">
        {CATEGORIES.map((cat) => {
          const checked = value === cat.name
          return (
            <label
              key={cat.name}
              className={cn(
                "relative flex min-h-[4.75rem] flex-col items-center justify-center gap-1.5 rounded-[var(--radius-control)] border bg-surface px-1 py-2 text-center text-xs font-semibold tracking-tight text-ink transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-saffron",
                checked ? "border-2" : "border-line hover:border-ink/30",
              )}
              style={checked ? { borderColor: categoryColorVar(cat.name) } : undefined}
            >
              <input
                type="radio"
                name={name}
                value={cat.name}
                checked={checked}
                onChange={() => onChange(cat.name)}
                className="sr-only"
              />
              <CategoryIcon category={cat.name} size="sm" />
              <span className="w-full leading-tight [hyphens:auto]" lang="en">{cat.name}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
