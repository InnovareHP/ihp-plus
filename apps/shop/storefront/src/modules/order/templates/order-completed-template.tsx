import OrderDocuments from "@modules/order/components/order-documents"

import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import NextSteps from "@modules/order/components/next-steps"
import OrderDetails from "@modules/order/components/order-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import PaymentDetails from "@modules/order/components/payment-details"
import { HttpTypes } from "@medusajs/types"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

export default function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  return (
    <div className="py-12 small:py-16">
      <div
        className="shop-container grid grid-cols-1 gap-y-10 small:grid-cols-[minmax(0,1fr)_380px] small:gap-x-16"
        data-testid="order-complete-container"
      >
        <div className="flex min-w-0 flex-col gap-y-8">
          <div className="flex flex-col gap-y-3">
            <h1 className="shop-display text-[48px] text-ink small:text-[64px]">
              Thank you!
            </h1>
            <p className="text-xl font-semibold leading-[23px] text-ink">
              Your order was placed successfully.
            </p>
          </div>
          <NextSteps orderId={order.id} />
          <OrderDetails order={order} />
          <section aria-labelledby="order-items-heading">
            <h2
              id="order-items-heading"
              className="mb-4 text-xl font-semibold leading-[23px] text-ink"
            >
              Items
            </h2>
            <Items order={order} />
          </section>
          <ShippingDetails order={order} />
          <PaymentDetails order={order} />
          <OrderDocuments order={order} />
          <Help />
        </div>
        <div className="relative">
          <section
            aria-labelledby="order-summary-heading"
            className="sticky top-[116px] flex flex-col gap-y-5 rounded-[10px] border-2 border-brand-600 p-5 small:px-[27px] small:py-7"
          >
            <h2
              id="order-summary-heading"
              className="text-xl font-semibold leading-[23px] text-ink"
            >
              Order summary
            </h2>
            <CartTotals totals={order} />
          </section>
        </div>
      </div>
    </div>
  )
}
