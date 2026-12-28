import { HttpTypes } from "@medusajs/types"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

const OrderDetails = ({ order, showStatus }: OrderDetailsProps) => {
  const formatStatus = (str: string) => {
    const formatted = str.split("_").join(" ")

    return formatted.slice(0, 1).toUpperCase() + formatted.slice(1)
  }

  return (
    <div className="flex flex-col gap-y-2 rounded-[10px] bg-mint-100 p-5 text-base text-ink">
      <p className="break-words">
        We have sent the order confirmation details to{" "}
        <span className="font-semibold" data-testid="order-email">
          {order.email}
        </span>
        .
      </p>
      <p>
        Order date:{" "}
        <span className="font-medium" data-testid="order-date">
          {new Date(order.created_at).toDateString()}
        </span>
      </p>
      <p>
        Order number:{" "}
        <span className="font-semibold" data-testid="order-id">
          {order.display_id}
        </span>
      </p>

      {showStatus && (
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <p>
            Order status:{" "}
            <span className="text-ink-muted" data-testid="order-status">
              {formatStatus(order.fulfillment_status)}
            </span>
          </p>
          <p>
            Payment status:{" "}
            <span className="text-ink-muted" data-testid="order-payment-status">
              {formatStatus(order.payment_status)}
            </span>
          </p>
        </div>
      )}
    </div>
  )
}

export default OrderDetails
