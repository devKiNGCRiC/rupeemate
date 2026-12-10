/**
 * APP LAYOUT
 * Desktop: navy sidebar + content. Phones: logo bar + content + bottom bar.
 */

import Header from "./Header"
import Sidebar from "./Sidebar"
import Footer from "./Footer"
import BottomNav from "./BottomNav"
import TopLoadingBar from "./TopLoadingBar"
import DemoBanner from "./DemoBanner"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:pl-64">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[200] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-on-ink"
      >
        Skip to content
      </a>
      <TopLoadingBar />
      <Sidebar />
      <div className="flex min-h-screen flex-col">
        <Header />
        <main id="main-content" className="flex-1 pb-24 md:pb-0">
          <DemoBanner />
          {children}
        </main>
        <Footer />
      </div>
      <BottomNav />
    </div>
  )
}
