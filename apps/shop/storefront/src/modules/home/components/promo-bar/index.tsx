import type { ShopSettings } from "@lib/data/shop-settings"
import { convertToLocale } from "@lib/util/money"

export default function PromoBar({
  currencyCode,
  shipping,
}: {
  currencyCode: string
  shipping?: ShopSettings["shipping"] | null
}) {
  // Only the US store has these delivery options.
  const freeOver = shipping?.standard?.free_over
  if (currencyCode.toLowerCase() !== "usd" || freeOver == null) {
    return null
  }
  return (
    <p className="bg-ui-fg-interactive text-ui-fg-on-color text-center text-small-plus py-2 px-4">
      Free standard shipping on US orders over{" "}
      {convertToLocale({
        amount: freeOver,
        currency_code: "usd",
        minimumFractionDigits: 0,
      })}
      {shipping?.rush && " · Rush delivery in 2–3 business days"}
    </p>
  )
}
