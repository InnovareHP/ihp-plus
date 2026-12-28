import { convertUnitToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@medusajs/ui"

type LineItemUnitPriceProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  style?: "default" | "tight"
  currencyCode: string
}

const LineItemUnitPrice = ({
  item,
  style = "default",
  currencyCode,
}: LineItemUnitPriceProps) => {
  const { total = 0, original_total = 0 } = item
  const hasReducedPrice = total < original_total

  const percentage_diff = Math.round(
    ((original_total - total) / original_total) * 100
  )

  return (
    <div className="flex h-full flex-col justify-center text-ink-muted">
      {hasReducedPrice && (
        <>
          <p>
            {style === "default" && <span>Original: </span>}
            <span
              className="line-through"
              data-testid="product-unit-original-price"
            >
              {convertUnitToLocale({
                amount: original_total / item.quantity,
                currency_code: currencyCode,
              })}
            </span>
          </p>
          {style === "default" && (
            <span className="text-brand-600">-{percentage_diff}%</span>
          )}
        </>
      )}
      <span
        className={clx("text-sm", {
          "text-brand-600": hasReducedPrice,
        })}
        data-testid="product-unit-price"
      >
        {convertUnitToLocale({
          amount: total / item.quantity,
          currency_code: currencyCode,
        })}
      </span>
    </div>
  )
}

export default LineItemUnitPrice
