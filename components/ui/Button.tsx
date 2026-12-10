/**
 * BUTTON
 * One button style for the whole app. Primary = saffron (the action colour).
 */

import Link from "next/link"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger"
type Size = "sm" | "md" | "lg"

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-saffron text-on-saffron hover:bg-saffron-hover active:bg-saffron-active shadow-[0_1px_0_rgba(26,35,64,0.15)]",
  secondary: "bg-surface text-ink border border-line hover:border-ink/30 hover:bg-sunken/60",
  ghost: "text-ink hover:bg-sunken",
  danger: "bg-danger text-white hover:bg-danger-hover",
}

const SIZES: Record<Size, string> = {
  sm: "min-h-9 px-3 text-sm gap-1.5",
  md: "min-h-11 px-4 text-base gap-2",
  lg: "min-h-12 px-6 text-lg gap-2",
}

export function buttonClass(variant: ButtonVariant = "primary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center rounded-[var(--radius-control)] font-semibold whitespace-nowrap",
    "transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none",
    VARIANTS[variant],
    SIZES[size],
    className,
  )
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant; size?: Size }

export default function Button({ variant = "primary", size = "md", className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...rest} />
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: Size }

export function ButtonLink({ variant = "primary", size = "md", className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />
}

/** Square icon-only button; label is required for screen readers. */
export function IconButton({
  label,
  className,
  type = "button",
  ...rest
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-[var(--radius-control)] text-ink-muted transition-colors duration-150 hover:bg-sunken hover:text-ink",
        className,
      )}
      {...rest}
    />
  )
}
