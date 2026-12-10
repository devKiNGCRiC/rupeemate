import type { Metadata } from "next"
import Link from "next/link"
import { CompassIcon } from "@phosphor-icons/react/ssr"
import EmptyState from "@/components/EmptyState"
import Logo from "@/components/ui/Logo"
import { ButtonLink } from "@/components/ui/Button"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="RupeeMate home">
            <Logo />
          </Link>
        </div>
      </header>
      <main id="main-content" className="flex flex-1 items-center justify-center px-6">
        <div>
          <p className="num text-center text-6xl text-line" aria-hidden="true">404</p>
          <EmptyState
            icon={CompassIcon}
            title="Page not found"
            text="That page does not exist or has moved."
            action={<ButtonLink href="/dashboard">Go to dashboard</ButtonLink>}
          />
        </div>
      </main>
    </div>
  )
}
