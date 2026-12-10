import type { NextConfig } from "next";

// RupeeMate is fully static (all data lives in the browser), so it is built
// as plain files in out/ and served free from Cloudflare.
//
// Security headers (CSP, HSTS, ...) are not set here: headers() is not
// supported with output: "export". They live in public/_headers, which
// Cloudflare applies to every response. See tests/headers.test.ts.
const nextConfig: NextConfig = {
  output: "export",
  reactCompiler: true,
  poweredByHeader: false,
};

export default nextConfig;
