import { PriceQuote } from "@lib/util/ihp-pricing"
import { convertToLocale, convertUnitToLocale } from "@lib/util/money"
import { clx } from "@medusajs/ui"

export default function ProductPrice({
  quote,
  isFrom,
  onPick,
}: {
  quote: PriceQuote | null
  isFrom: boolean
  // Lets a table row set the quantity to that price band's minimum.
  onPick?: (quantity: number) => void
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
        <table className="w-full text-small-regular">
          <caption className="text-left text-ui-fg-subtle pb-1">
            Order more, pay less per piece
          </caption>
          <thead>
            <tr className="text-ui-fg-subtle">
              <th scope="col" className="text-left font-normal py-1">
                Quantity
              </th>
              <th scope="col" className="text-right font-normal py-1">
                Each
              </th>
              <th scope="col" className="text-right font-normal py-1">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {quote.bands.map((band) => {
              const active =
                quote.quantity >= band.min && quote.quantity <= band.max
              const first = quote.bands[0]!.unit
              const saving = Math.round((1 - band.unit / first) * 100)
              return (
                <tr
                  key={band.min}
                  className={clx("border-t border-ui-border-base", {
                    "font-semibold text-ui-fg-base bg-ui-bg-subtle": active,
                  })}
                >
                  <th scope="row" className="text-left font-normal py-1">
                    {onPick ? (
                      <button
                        type="button"
                        className="underline text-ui-fg-interactive"
                        onClick={() => onPick(band.min)}
                        aria-label={`Choose ${band.min.toLocaleString(
                          "en-US"
                        )} pieces`}
                      >
                        {band.min.toLocaleString("en-US")}
                      </button>
                    ) : (
                      band.min.toLocaleString("en-US")
                    )}
                    {band.max > band.min &&
                      `–${band.max.toLocaleString("en-US")}`}
                    {active && <span className="sr-only"> (your price)</span>}
                  </th>
                  <td className="text-right py-1">
                    {unit(band.unit)}
                    {saving > 0 && (
                      <span className="block text-ui-fg-subtle font-normal">
                        save {saving}%
                      </span>
                    )}
                  </td>
                  <td className="text-right py-1">
                    {convertToLocale({
                      amount: band.unit * band.min,
                      currency_code: quote.currencyCode,
                    })}
                    <span className="block text-ui-fg-subtle font-normal">
                      for {band.min.toLocaleString("en-US")}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
