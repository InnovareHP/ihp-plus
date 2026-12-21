import type { ShopSettings } from "@lib/data/shop-settings"
import { convertToLocale } from "@lib/util/money"
import { deliveryDays } from "@lib/util/delivery"

export default function PromoBar({
  currencyCode,
  shipping,
}: {
  currencyCode?: string
  shipping?: ShopSettings["shipping"] | null
}) {
  // Only the US store has these delivery options.
  const freeOver = shipping?.standard?.free_over
  if (currencyCode?.toLowerCase() !== "usd" || freeOver == null) {
    return null
  }
  return (
    <p className="bg-mint-300 px-4 py-3 text-center text-sm font-semibold uppercase text-ink small:py-[10px] small:text-lg small:leading-[30px]">
      First kg ships free on US standard orders of{" "}
      <span className="text-brand-600">
        {convertToLocale({
          amount: freeOver,
          currency_code: "usd",
          minimumFractionDigits: 0,
        })}
        {" or more"}
      </span>
      {shipping?.rush &&
        ` · Rush delivery in ${deliveryDays(shipping.rush, "rush")}`}
    </p>
  )
}
