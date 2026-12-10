import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

// Cloudflare applies public/_headers to the static export. next.config.ts
// headers() is not supported with output: "export", so this file is the only
// source of the security headers in production.
const text = readFileSync("public/_headers", "utf8")
const lines = text.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith("#"))
const header = (name: string) => lines.find((l) => l.trim().toLowerCase().startsWith(`${name.toLowerCase()}:`))?.trim()

describe("public/_headers", () => {
  it("applies to every path", () => {
    expect(lines[0].trim()).toBe("/*")
  })

  it("sends the security headers", () => {
    expect(header("Strict-Transport-Security")).toBe("Strict-Transport-Security: max-age=63072000; includeSubDomains")
    expect(header("X-Content-Type-Options")).toBe("X-Content-Type-Options: nosniff")
    expect(header("X-Frame-Options")).toBe("X-Frame-Options: DENY")
    expect(header("Referrer-Policy")).toBe("Referrer-Policy: strict-origin-when-cross-origin")
    expect(header("Cross-Origin-Opener-Policy")).toBe("Cross-Origin-Opener-Policy: same-origin")
    expect(header("Permissions-Policy")).toContain("camera=()")
  })

  it("has a strict production CSP", () => {
    const csp = header("Content-Security-Policy") ?? ""
    for (const d of ["default-src 'self'", "object-src 'none'", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "upgrade-insecure-requests"]) {
      expect(csp).toContain(d)
    }
    expect(csp).not.toContain("unsafe-eval")
  })
})
