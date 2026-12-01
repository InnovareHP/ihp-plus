import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@medusajs/ui"
import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderProgress from "@modules/order/components/order-progress"
import ShippingDetails from "@modules/order/components/shipping-details"

export default function OrderStatusTemplate({
  order,
}: {
  order: HttpTypes.StoreOrder
}) {
  return (
    <div className="py-6 min-h-[calc(100vh-64px)]">
      <div
        className="content-container flex flex-col gap-y-8 max-w-4xl w-full py-10"
        data-testid="order-status-container"
      >
        <div className="flex flex-col gap-y-1">
          <Heading level="h1" className="text-3xl-regular text-ui-fg-base">
            Order #{order.display_id}
          </Heading>
          <Text className="txt-medium text-ui-fg-subtle">
            Placed{" "}
            {new Date(order.created_at).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </Text>
        </div>
        <OrderProgress order={order} />
        <ShippingDetails order={order} />
        <Heading level="h2" className="text-xl-semi">
          Items
        </Heading>
        <Items order={order} />
        <CartTotals totals={order} />
        <Help />
      </div>
    </div>
  )
}
