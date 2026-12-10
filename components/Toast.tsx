"use client"

/**
 * TOAST
 * Short confirmation with an optional action (e.g. Undo). Auto-dismisses.
 * Phones: above the bottom bar. Desktop: top right.
 */

import { useEffect, useRef } from "react"
import { CheckCircleIcon, InfoIcon, WarningCircleIcon, XIcon } from "@phosphor-icons/react/ssr"
import { cn } from "@/lib/utils"

export type ToastType = "success" | "error" | "info"

interface ToastProps {
  message: string
  type: ToastType
  onClose: () => void
  duration?: number
  /** Optional button shown next to the message, e.g. Undo. Closes the toast when clicked. */
  action?: { label: string; onClick: () => void }
}

const STYLE = {
  success: { icon: CheckCircleIcon, bar: "bg-good", tone: "text-good" },
  error: { icon: WarningCircleIcon, bar: "bg-danger", tone: "text-danger" },
  info: { icon: InfoIcon, bar: "bg-ink", tone: "text-ink" },
}

export default function Toast({ message, type, onClose, duration = 3000, action }: ToastProps) {
  // Keep the latest onClose in a ref so a parent re-render (new function each
  // time) does not restart the auto-dismiss timer.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  // Restart the timer when a new message arrives while a toast is already showing.
  useEffect(() => {
    const timer = setTimeout(() => onCloseRef.current(), duration)
    return () => clearTimeout(timer)
  }, [duration, message, type])

  const s = STYLE[type]
  const Icon = s.icon

  return (
    <div
      className="fixed inset-x-4 bottom-24 z-[200] animate-toast-in md:inset-x-auto md:bottom-auto md:right-6 md:top-20 md:w-96"
      role={type === "error" ? "alert" : "status"}
    >
      <div className="relative flex items-center gap-3 overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface py-3 pl-5 pr-2 shadow-[0_8px_24px_rgba(26,35,64,0.14)]">
        <span className={cn("absolute inset-y-0 left-0 w-1", s.bar)} aria-hidden="true" />
        <Icon size={20} weight="fill" className={cn("shrink-0", s.tone)} aria-hidden="true" />
        <p className="flex-1 text-base leading-snug text-ink">{message}</p>
        {action && (
          <button
            type="button"
            onClick={() => {
              action.onClick()
              onClose()
            }}
            className="min-h-9 shrink-0 rounded-lg px-3 text-sm font-bold text-saffron-text hover:bg-saffron-wash"
          >
            {action.label}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-sunken hover:text-ink"
          aria-label="Close notification"
        >
          <XIcon size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
