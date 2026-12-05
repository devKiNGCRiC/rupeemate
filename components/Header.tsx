/**
 * HEADER COMPONENT
 * Logo, the app's main action (Add expense) and the mobile menu button.
 * Page navigation lives only in the sidebar, so there is one menu, not two.
 */

"use client"

import Link from "next/link"
import { Menu, Plus, Zap } from "lucide-react"

interface HeaderProps {
  onMenuToggle?: () => void
  isMenuOpen?: boolean
}

export default function Header({ onMenuToggle, isMenuOpen = false }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-black/85 border-b border-cyan-400/20">
      <div className="px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          <Link href="/" className="flex items-center gap-2.5 group" aria-label="RupeeMate home">
            <span className="relative icon-glow">
              <Zap className="w-7 h-7 neon-text-cyan" aria-hidden="true" />
            </span>
            <span className="text-lg sm:text-xl font-bungee holographic">RUPEEMATE</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/expenses#add-expense"
              className="flex items-center gap-2 h-11 px-3 sm:px-4 rounded-xl bg-cyan-400 text-black font-rajdhani font-bold text-base hover:bg-cyan-300 transition-colors"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
              <span className="hidden xs:inline">Add expense</span>
              <span className="sr-only xs:hidden">Add expense</span>
            </Link>

            <button
              type="button"
              onClick={onMenuToggle}
              className="md:hidden flex items-center justify-center w-11 h-11 rounded-xl border border-cyan-400/30 text-cyan-200 hover:bg-cyan-400/10 transition-colors cursor-pointer"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              aria-controls="app-sidebar"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
