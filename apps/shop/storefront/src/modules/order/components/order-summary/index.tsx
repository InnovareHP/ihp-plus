import { convertToLocale, shippingPrice } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OrderSummaryProps = {
  order: HttpTypes.StoreOrder
}

const OrderSummary = ({ order }: OrderSummaryProps) => {
  const getAmount = (amount?: number | null) =>
    convertToLocale({
      amount: amount ?? 0,
      currency_code: order.currency_code,
    })

  return (
    <section
      aria-labelledby="order-summary-heading"
      className="flex flex-col gap-y-5 rounded-[10px] border-2 border-brand-600 p-5 small:px-[27px] small:py-7"
    >
      <h2
        id="order-summary-heading"
        className="text-xl font-semibold leading-[23px] text-ink"
      >
        Order summary
      </h2>
      <div>
        <div className="flex flex-col gap-y-3 text-sm font-medium text-ink-muted">
          <div className="flex items-center justify-between gap-x-4">
            <span>Subtotal</span>
            <span>{getAmount(order.subtotal)}</span>
          </div>
          {order.discount_total > 0 && (
            <div className="flex items-center justify-between gap-x-4">
              <span>Discount</span>
              <span className="text-[#076d0a]">
                - {getAmount(order.discount_total)}
              </span>
            </div>
          )}
          {order.gift_card_total > 0 && (
            <div className="flex items-center justify-between gap-x-4">
              <span>Discount</span>
              <span className="text-[#076d0a]">
                - {getAmount(order.gift_card_total)}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between gap-x-4">
            <span>Shipping</span>
            <span>
              {shippingPrice(order.shipping_total ?? 0, order.currency_code)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-x-4">
            <span>Taxes</span>
            <span>{getAmount(order.tax_total)}</span>
          </div>
        </div>
        <div className="mt-4 flex items-end justify-between gap-x-4 border-t-2 border-[#d9d9d9] pt-4">
          <span className="text-sm font-semibold text-ink">Total</span>
          <span className="font-display text-[32px] font-semibold leading-[25px] text-ink">
            {getAmount(order.total)}
          </span>
        </div>
      </div>
    </section>
  )
}

export default OrderSummary
