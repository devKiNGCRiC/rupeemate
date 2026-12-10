"use client"

/**
 * DEMO BANNER
 * While sample expenses are present, every app page says so, with a one-tap
 * way out. Sample entries never mix silently with real ones.
 */

import { SparkleIcon } from "@phosphor-icons/react/ssr"
import { useAppData } from "@/components/AppDataProvider"

export default function DemoBanner() {
  const { ready, hasDemo, removeDemo } = useAppData()
  if (!ready || !hasDemo) return null
  return (
    <div className="border-b border-line bg-sunken">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-sm text-ink sm:px-6 lg:px-8" role="status">
        <SparkleIcon size={18} weight="duotone" className="shrink-0 text-saffron-text" aria-hidden="true" />
        <p className="min-w-0 flex-1">
          You are looking at sample data.<span className="hidden sm:inline"> Anything you add yourself is kept when you remove it.</span>
        </p>
        <button
          type="button"
          onClick={() => removeDemo()}
          className="min-h-9 rounded-lg px-3 font-semibold text-saffron-text underline-offset-2 hover:bg-saffron-wash hover:underline"
        >
          Remove sample data
        </button>
      </div>
    </div>
  )
}
