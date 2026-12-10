/*
 * RUPEEMATE SERVICE WORKER
 * Makes the installed app open without a network. The data already lives in
 * localStorage, so only the pages and their files need caching.
 *
 * - Pages: network first (always fresh online), cached copy when offline.
 * - /_next/static and icons: cache first (file names change on every build).
 * - Install precaches every page and the scripts and styles they reference.
 *
 * Bump VERSION to drop old caches. tests/pwa.test.ts checks PAGES against app/(app).
 */

const VERSION = "v1"
const PAGE_CACHE = `rupeemate-pages-${VERSION}`
const ASSET_CACHE = `rupeemate-assets-${VERSION}`
const PAGES = ["/", "/dashboard", "/expenses", "/analytics", "/categories", "/budget", "/settings", "/privacy", "/receipts"]
const FALLBACK = "/dashboard"

/** "/expenses/" and "/expenses.html" are the same page as "/expenses". */
function pageKey(url) {
  const path = new URL(url, self.location.origin).pathname.replace(/\.html$/, "").replace(/\/+$/, "")
  return path === "" || path === "/index" ? "/" : path
}

/** A redirected response cannot answer a navigation; copy it into a plain one. */
async function clean(response) {
  if (!response.redirected) return response
  const body = await response.blob()
  return new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers })
}

async function precache() {
  const pages = await caches.open(PAGE_CACHE)
  const assets = await caches.open(ASSET_CACHE)
  const assetUrls = new Set()
  await Promise.all(
    PAGES.map(async (page) => {
      try {
        const res = await fetch(page, { cache: "reload" })
        if (!res.ok) return
        const copy = await clean(res)
        const html = await copy.clone().text()
        for (const m of html.matchAll(/["'(](\/_next\/static\/[^"'()\s]+)/g)) assetUrls.add(m[1])
        await pages.put(page, copy)
      } catch {
        // Offline during install: the page is cached on its first visit instead
      }
    }),
  )
  await Promise.all([...assetUrls].map((url) => assets.add(url).catch(() => {})))
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()))
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("rupeemate-") && k !== PAGE_CACHE && k !== ASSET_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function networkFirstPage(request) {
  const key = pageKey(request.url)
  const cache = await caches.open(PAGE_CACHE)
  try {
    const res = await clean(await fetch(request))
    if (res.ok) await cache.put(key, res.clone())
    return res
  } catch {
    return (await cache.match(key)) || (await cache.match(FALLBACK)) || Response.error()
  }
}

async function cacheFirstAsset(request) {
  const cache = await caches.open(ASSET_CACHE)
  const hit = await cache.match(request)
  if (hit) return hit
  const res = await fetch(request)
  if (res.ok) await cache.put(request, res.clone())
  return res
}

async function networkThenCache(request) {
  const cache = await caches.open(ASSET_CACHE)
  try {
    const res = await fetch(request)
    if (res.ok) await cache.put(request, res.clone())
    return res
  } catch {
    return (await cache.match(request)) || Response.error()
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request))
  } else if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(cacheFirstAsset(request))
  } else {
    // Route data for client-side navigation, the manifest, favicons
    event.respondWith(networkThenCache(request))
  }
})
