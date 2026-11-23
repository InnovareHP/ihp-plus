import { PriceQuote } from "@lib/util/ihp-pricing"
import { convertToLocale, convertUnitToLocale } from "@lib/util/money"
import { clx } from "@medusajs/ui"

export default function ProductPrice({
  quote,
  isFrom,
}: {
  quote: PriceQuote | null
  isFrom: boolean
}) {
  if (!quote) {
    return (
      <p className="text-base-regular text-ui-fg-subtle">
        Not available in your region
      </p>
    )
  }

  const unit = (amount: number) =>
    convertUnitToLocale({ amount, currency_code: quote.currencyCode })

  return (
    <div className="flex flex-col gap-y-2 text-ui-fg-base">
      <p className="text-xl-semi" aria-live="polite">
        <span data-testid="product-price" data-value={quote.unit}>
          {isFrom && "From "}
          {unit(quote.unit)} per unit
        </span>
        <span className="text-base-regular text-ui-fg-subtle">
          {" · "}
          {convertToLocale({
            amount: quote.total,
            currency_code: quote.currencyCode,
          })}{" "}
          for {quote.quantity.toLocaleString("en-US")}
        </span>
      </p>
      {quote.bands.length > 1 && (
        <ul
          className="text-small-regular text-ui-fg-subtle"
          aria-label="Price per unit by quantity"
        >
          {quote.bands.map((band) => {
            const active =
              quote.quantity >= band.min && quote.quantity <= band.max
            return (
              <li
                key={band.min}
                className={clx({ "font-semibold text-ui-fg-base": active })}
              >
                {band.min.toLocaleString("en-US")}–
                {band.max.toLocaleString("en-US")}: {unit(band.unit)} each
                {active && <span className="sr-only"> (your price)</span>}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
