"use client"

import OrderCard from "../order-card"
import ShopButton from "@modules/common/components/shop-button"
import { HttpTypes } from "@medusajs/types"

const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  if (orders?.length) {
    return (
      <ul className="flex w-full flex-col gap-y-4">
        {orders.map((o) => (
          <li key={o.id}>
            <OrderCard order={o} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div
      className="flex w-full flex-col items-center gap-y-3 rounded-[10px] bg-mint-100 p-8 text-center"
      data-testid="no-orders-container"
    >
      <h2 className="text-xl font-semibold leading-[23px] text-ink">
        No orders yet
      </h2>
      <p className="text-base text-ink">
        You don&apos;t have any orders yet. Once you place one, you can follow
        it here.
      </p>
      <ShopButton
        href="/"
        className="mt-3"
        data-testid="continue-shopping-button"
      >
        Continue shopping
      </ShopButton>
    </div>
  )
}

export default OrderOverview
