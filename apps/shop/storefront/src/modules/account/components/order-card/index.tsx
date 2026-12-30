import ReorderButton from "@modules/order/components/reorder-button"
import { useMemo } from "react"

import Thumbnail from "@modules/products/components/thumbnail"
import ShopButton from "@modules/common/components/shop-button"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

const OrderCard = ({ order }: OrderCardProps) => {
  const numberOfLines = useMemo(() => {
    return (
      order.items?.reduce((acc, item) => {
        return acc + item.quantity
      }, 0) ?? 0
    )
  }, [order])

  const numberOfProducts = useMemo(() => {
    return order.items?.length ?? 0
  }, [order])

  // Four tiles fit a row, so the last one becomes a count only when there are more products.
  const shown = numberOfProducts > 4 ? 3 : 4

  return (
    <div
      className="flex flex-col gap-y-5 rounded-[10px] border border-[#d9d9d9] bg-white p-5"
      data-testid="order-card"
    >
      <div className="flex flex-col gap-y-1">
        <h2 className="text-xl font-semibold leading-[23px] text-ink">
          Order #<span data-testid="order-display-id">{order.display_id}</span>
        </h2>
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-muted">
          <span data-testid="order-created-at">
            {new Date(order.created_at).toDateString()}
          </span>
          <span aria-hidden>·</span>
          <span className="font-semibold text-ink" data-testid="order-amount">
            {convertToLocale({
              amount: order.total,
              currency_code: order.currency_code,
            })}
          </span>
          <span aria-hidden>·</span>
          <span>{`${numberOfLines} ${
            numberOfLines > 1 ? "items" : "item"
          }`}</span>
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4 xsmall:grid-cols-4">
        {order.items?.slice(0, shown).map((i) => {
          return (
            <div
              key={i.id}
              className="flex min-w-0 flex-col gap-y-2"
              data-testid="order-item"
            >
              <Thumbnail
                thumbnail={i.thumbnail}
                images={[]}
                size="square"
                className="rounded-[10px] bg-canvas shadow-none"
              />
              <div className="flex min-w-0 items-baseline text-sm text-ink">
                <span
                  className="min-w-0 truncate font-semibold"
                  data-testid="item-title"
                  title={i.title}
                >
                  {i.title}
                </span>
                <span className="ml-2 shrink-0 text-ink-muted">x</span>
                <span
                  className="shrink-0 text-ink-muted"
                  data-testid="item-quantity"
                >
                  {i.quantity}
                </span>
              </div>
            </div>
          )
        })}
        {numberOfProducts > 4 && (
          <div className="flex aspect-square w-full flex-col items-center justify-center rounded-[10px] bg-canvas">
            <span className="text-sm font-semibold text-ink">
              + {numberOfProducts - shown}
            </span>
            <span className="text-sm text-ink-muted">more</span>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-start justify-end gap-3">
        <ReorderButton orderId={order.id} />
        <ShopButton
          href={`/account/orders/details/${order.id}`}
          variant="outline"
          data-testid="order-details-link"
        >
          See details
        </ShopButton>
      </div>
    </div>
  )
}

export default OrderCard
