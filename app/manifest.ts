import type { MetadataRoute } from "next"
import { PALETTE } from "@/lib/palette"

// Lets people install RupeeMate on their home screen. It opens straight to the
// dashboard; public/sw.js keeps every page available offline.
export const dynamic = "force-static"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RupeeMate",
    short_name: "RupeeMate",
    description: "A private expense tracker for India. Your data stays on your device.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: PALETTE.paper,
    theme_color: PALETTE.paper,
    lang: "en-IN",
    categories: ["finance", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [{ name: "Add expense", url: "/expenses#add-expense", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] }],
  }
}
