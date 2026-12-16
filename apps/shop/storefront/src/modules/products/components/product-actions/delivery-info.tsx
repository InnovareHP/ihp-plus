import type { ShopSettings } from "@lib/data/shop-settings"
import { convertToLocale } from "@lib/util/money"
import { deliveryDays } from "@lib/util/delivery"

const usd = (amount: number) =>
  convertToLocale({ amount, currency_code: "usd", minimumFractionDigits: 0 })

export default function DeliveryInfo({
  currencyCode,
  shipping,
}: {
  currencyCode: string
  shipping?: ShopSettings["shipping"] | null
}) {
  if (currencyCode.toLowerCase() !== "usd" || !shipping?.standard) {
    return null
  }
  const { standard, rush } = shipping
  return (
    <div className="flex flex-col gap-y-1 rounded-rounded bg-ui-bg-subtle p-3 text-small-regular">
      <p>
        <span className="font-semibold">Standard:</span>{" "}
        {deliveryDays(standard, "standard")} after you approve your proof
        {standard.amount ? `, ${usd(standard.amount)}` : ", free"}.
        {standard.free_over != null &&
          ` Base rate waived on print orders of ${usd(
            standard.free_over
          )} or more.`}
      </p>
      {rush?.amount != null && (
        <p>
          <span className="font-semibold">Rush:</span>{" "}
          {deliveryDays(rush, "rush")} for {usd(rush.amount)}. Choose your speed
          at checkout.
        </p>
      )}
      <p>
        Rates include the first kg. Each additional kg or part thereof adds $2.
      </p>
    </div>
  )
}
