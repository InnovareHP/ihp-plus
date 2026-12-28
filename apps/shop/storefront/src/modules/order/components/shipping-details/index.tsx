import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type ShippingDetailsProps = {
  order: HttpTypes.StoreOrder
}

const ShippingDetails = ({ order }: ShippingDetailsProps) => {
  return (
    <section aria-labelledby="order-delivery-heading">
      <h2
        id="order-delivery-heading"
        className="mb-4 text-xl font-semibold leading-[23px] text-ink"
      >
        Delivery
      </h2>
      <div className="grid grid-cols-1 gap-6 rounded-[10px] border border-[#d9d9d9] p-5 xsmall:grid-cols-2">
        <div
          className="flex min-w-0 flex-col break-words text-sm text-ink-muted"
          data-testid="shipping-address-summary"
        >
          <p className="mb-1 text-sm font-medium text-ink">Shipping address</p>
          <p>
            {order.shipping_address?.first_name}{" "}
            {order.shipping_address?.last_name}
          </p>
          <p>
            {order.shipping_address?.address_1}{" "}
            {order.shipping_address?.address_2}
          </p>
          <p>
            {order.shipping_address?.postal_code},{" "}
            {order.shipping_address?.city}
          </p>
          <p>{order.shipping_address?.country_code?.toUpperCase()}</p>
        </div>

        <div
          className="flex min-w-0 flex-col break-words text-sm text-ink-muted"
          data-testid="shipping-contact-summary"
        >
          <p className="mb-1 text-sm font-medium text-ink">Contact</p>
          <p>{order.shipping_address?.phone}</p>
          <p>{order.email}</p>
        </div>

        <div
          className="flex min-w-0 flex-col break-words text-sm text-ink-muted"
          data-testid="shipping-method-summary"
        >
          <p className="mb-1 text-sm font-medium text-ink">Method</p>
          {/* An order can reach here without a shipping method, which used to crash the page. */}
          <p>
            {order.shipping_methods?.[0]
              ? `${order.shipping_methods[0].name} (${convertToLocale({
                  amount: order.shipping_methods[0].total ?? 0,
                  currency_code: order.currency_code,
                })})`
              : "Not chosen"}
          </p>
        </div>
      </div>
    </section>
  )
}

export default ShippingDetails
