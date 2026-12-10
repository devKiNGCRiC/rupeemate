/**
 * SUPPORT
 * RupeeMate is free and has no ads. If the owner sets a UPI ID here, Settings
 * shows a small "Support RupeeMate" card with a UPI pay link. Empty = hidden.
 */

/** Your UPI ID, e.g. "name@okhdfcbank". Leave empty to hide the support card. */
export const SUPPORT_UPI_ID = ""

const UPI_ID = /^[\w.-]{2,256}@[a-zA-Z]{2,64}$/

/** A upi:// pay link for this ID, or null when the ID is missing or not a UPI ID. */
export function buildUpiLink(upiId: string, payeeName: string): string | null {
  const id = upiId.trim()
  if (!UPI_ID.test(id)) return null
  const params = new URLSearchParams({ pa: id, pn: payeeName, cu: "INR" })
  return `upi://pay?${params.toString()}`
}
