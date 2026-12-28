import OrderDocuments from "@modules/order/components/order-documents"
import { HttpTypes } from "@medusajs/types"
import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderProgress from "@modules/order/components/order-progress"
import ProofReview from "@modules/order/components/proof-review"
import ReorderButton from "@modules/order/components/reorder-button"
import { proofOf } from "@lib/util/proof"
import ShippingDetails from "@modules/order/components/shipping-details"

export default function OrderStatusTemplate({
  order,
}: {
  order: HttpTypes.StoreOrder
}) {
  return (
    <div className="py-12 small:py-16">
      <div
        className="shop-container flex max-w-4xl flex-col gap-y-10"
        data-testid="order-status-container"
      >
        <div className="flex flex-col gap-y-2">
          <h1 className="shop-display text-[48px] text-ink small:text-[64px]">
            Order #{order.display_id}
          </h1>
          <p className="text-base text-ink-muted">
            Placed{" "}
            {new Date(order.created_at).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
        <OrderProgress order={order} />
        {proofOf(order) && order.status !== "canceled" && (
          <ProofReview orderId={order.id} proof={proofOf(order)!} />
        )}
        <ShippingDetails order={order} />
        <section aria-labelledby="order-items-heading">
          <h2
            id="order-items-heading"
            className="mb-4 text-xl font-semibold leading-[23px] text-ink"
          >
            Items
          </h2>
          <Items order={order} />
        </section>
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
          <CartTotals totals={order} />
        </section>
        <div className="flex flex-col gap-y-6">
          <OrderDocuments order={order} />
          <ReorderButton orderId={order.id} />
        </div>
        <Help />
      </div>
    </div>
  )
}
