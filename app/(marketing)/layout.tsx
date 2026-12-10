import Link from "next/link"
import { Anek_Devanagari } from "next/font/google"
import Footer from "@/components/Footer"
import Logo from "@/components/ui/Logo"
import { ButtonLink } from "@/components/ui/Button"

// Only the home page uses Devanagari (the हिसाब eyebrow).
const anekDeva = Anek_Devanagari({
  variable: "--font-anek-deva",
  subsets: ["devanagari"],
  weight: ["600"],
})

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${anekDeva.variable} flex min-h-screen flex-col`}>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="RupeeMate home">
            <Logo />
          </Link>
          <ButtonLink href="/dashboard" variant="secondary">
            Open app
          </ButtonLink>
        </div>
      </header>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <div className="[&>footer]:mb-0">
        <Footer />
      </div>
    </div>
  )
}
