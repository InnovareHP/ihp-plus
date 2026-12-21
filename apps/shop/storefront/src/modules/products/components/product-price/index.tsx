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
      <p className="text-base text-ink-muted">Not available in your region</p>
    )
  }

  return (
    <div className="flex flex-col gap-y-1" aria-live="polite">
      <p className="text-[32px] font-semibold leading-tight text-ink">
        {isFrom && <span className="text-xl">From </span>}
        {convertToLocale({
          amount: quote.total,
          currency_code: quote.currencyCode,
        })}
      </p>
      <p className="text-base text-ink-muted">
        <span data-testid="product-price" data-value={quote.unit}>
          {convertUnitToLocale({
            amount: quote.unit,
            currency_code: quote.currencyCode,
          })}{" "}
          each
        </span>{" "}
        / {quote.quantity.toLocaleString("en-US")} units
      </p>
    </div>
  )
}
