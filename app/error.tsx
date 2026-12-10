"use client"

import { useEffect } from "react"
import { WarningCircleIcon } from "@phosphor-icons/react/ssr"
import EmptyState from "@/components/EmptyState"
import Button from "@/components/ui/Button"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Surfaces in the browser console so a bug report can include it
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6" role="alert">
      <EmptyState
        icon={WarningCircleIcon}
        title="Something went wrong"
        text="This page hit an unexpected error. Your saved expenses are not affected. Try again, and if it keeps happening, reload the page."
        action={<Button onClick={reset}>Try again</Button>}
      />
    </div>
  )
}
