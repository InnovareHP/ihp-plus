export default function PromoBar({ currencyCode }: { currencyCode: string }) {
  // Only the US store has the free-shipping threshold (scripts/us-shipping.ts in the shop API).
  if (currencyCode.toLowerCase() !== "usd") {
    return null
  }
  return (
    <p className="bg-ui-fg-interactive text-ui-fg-on-color text-center text-small-semi py-2 px-4">
      Free standard shipping on US orders over $100 · Rush delivery in 2–3
      business days
    </p>
  )
}
