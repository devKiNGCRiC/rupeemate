import { describe, expect, it } from "vitest"
import { buildUpiLink } from "@/lib/support"

describe("buildUpiLink", () => {
  it("returns null when no UPI ID is configured", () => {
    expect(buildUpiLink("", "RupeeMate")).toBeNull()
    expect(buildUpiLink("   ", "x")).toBeNull()
  })

  it("builds an encoded upi:// pay link in rupees", () => {
    expect(buildUpiLink("king@upi", "RupeeMate")).toBe("upi://pay?pa=king%40upi&pn=RupeeMate&cu=INR")
  })

  it("rejects something that is not a UPI ID", () => {
    expect(buildUpiLink("bad id", "x")).toBeNull()
    expect(buildUpiLink("javascript:alert(1)", "x")).toBeNull()
  })
})
