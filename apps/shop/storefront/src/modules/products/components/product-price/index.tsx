import { PriceQuote } from "@lib/util/ihp-pricing"
import { convertToLocale, convertUnitToLocale } from "@lib/util/money"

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
    <div className="border-y border-ui-border-base py-4 text-ui-fg-base">
      <p
        className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xl-semi"
        aria-live="polite"
      >
        <span data-testid="product-price" data-value={quote.unit}>
          {isFrom && "From "}
          {unit(quote.unit)} per unit
        </span>
        <span className="text-base-regular text-ui-fg-subtle">
          {convertToLocale({
            amount: quote.total,
            currency_code: quote.currencyCode,
          })}{" "}
          for {quote.quantity.toLocaleString("en-US")}
        </span>
      </p>
    </div>
  )
}
