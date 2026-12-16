import type { ShopSettings } from "@lib/data/shop-settings"
import { convertToLocale } from "@lib/util/money"
import { deliveryDays } from "@lib/util/delivery"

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
      First kg ships free on US standard orders of{" "}
      {convertToLocale({
        amount: freeOver,
        currency_code: "usd",
        minimumFractionDigits: 0,
      })}
      {" or more"}
      {shipping?.rush &&
        ` · Rush delivery in ${deliveryDays(shipping.rush, "rush")}`}
    </p>
  )
}
