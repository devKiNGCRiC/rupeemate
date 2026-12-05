/**
 * TOAST NOTIFICATION COMPONENT
 * Success/Error/Info notifications with auto-dismiss
 */

"use client"

import { useEffect, useRef } from "react"
import { CheckCircle, XCircle, Info, X } from "lucide-react"

export type ToastType = "success" | "error" | "info"

interface ToastProps {
  message: string
  type: ToastType
  onClose: () => void
  duration?: number
  /** Optional button shown next to the message, e.g. Undo. Closes the toast when clicked. */
  action?: { label: string; onClick: () => void }
}

const icons = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
}

const colors = {
  success: {
    bg: "bg-emerald-950/80",
    border: "border-emerald-400/40",
    text: "text-emerald-200",
    glow: "shadow-lg shadow-black/40",
  },
  error: {
    bg: "bg-rose-950/80",
    border: "border-rose-400/40",
    text: "text-rose-100",
    glow: "shadow-lg shadow-black/40",
  },
  info: {
    bg: "bg-slate-950/85",
    border: "border-cyan-400/40",
    text: "text-cyan-50",
    glow: "shadow-lg shadow-black/40",
  },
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

  const Icon = icons[type]
  const colorScheme = colors[type]

  return (
    <div
      className="fixed top-20 right-4 z-200 max-w-sm w-full animate-slide-in-right"
      role={type === "error" ? "alert" : "status"}
    >
      <div
        className={`${colorScheme.bg} ${colorScheme.border} ${colorScheme.glow} backdrop-blur-xl border rounded-2xl p-4 flex items-start gap-3`}
      >
        <Icon className={`w-5 h-5 ${colorScheme.text} shrink-0 mt-0.5`} />
        <p className={`font-rajdhani text-base ${colorScheme.text} flex-1 leading-relaxed`}>
          {message}
        </p>
        {action && (
          <button
            type="button"
            onClick={() => {
              action.onClick()
              onClose()
            }}
            className="px-3 min-h-9 rounded-lg bg-cyan-400 text-black font-rajdhani font-bold text-sm hover:bg-cyan-300 transition-colors cursor-pointer shrink-0"
          >
            {action.label}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Close notification"
        >
          <X className={`w-4 h-4 ${colorScheme.text}`} />
        </button>
      </div>
    </div>
  )
}
