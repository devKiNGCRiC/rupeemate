/**
 * PAGE SHELL
 * Shared background, container and heading for content pages.
 * The holographic page title is the one loud element on each page; everything
 * below it stays calm so the numbers are what stand out.
 */

import type { ReactNode } from "react"

interface PageShellProps {
  title: string
  subtitle: string
  /** Optional element shown to the right of the title, e.g. a status chip. */
  aside?: ReactNode
  children: ReactNode
}

export default function PageShell({ title, subtitle, aside, children }: PageShellProps) {
  return (
    <div className="relative overflow-hidden min-h-full">
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute inset-0 cyber-grid opacity-30"></div>
        <div className="aurora-layer"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 relative z-10">
        <div className="mb-6 sm:mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bungee holographic">{title}</h1>
            <p className="mt-1 text-base font-rajdhani text-cyan-100/75">{subtitle}</p>
          </div>
          {aside}
        </div>

        {children}
      </div>
    </div>
  )
}
