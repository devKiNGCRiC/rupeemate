"use client"

import { useEffect } from "react"

/**
 * Registers public/sw.js in production builds only, so `next dev` never serves
 * stale pages from a cache.
 */
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Not fatal: the app works online without it
    })
  }, [])
  return null
}
