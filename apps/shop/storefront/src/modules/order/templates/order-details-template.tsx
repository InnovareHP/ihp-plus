"use client"

import OrderClaims from "@modules/order/components/order-claims"
import WriteReview from "@modules/order/components/write-review"
import OrderDocuments from "@modules/order/components/order-documents"
import { XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import OrderProgress from "@modules/order/components/order-progress"
import OrderSummary from "@modules/order/components/order-summary"
import ReorderButton from "@modules/order/components/reorder-button"
import ShippingDetails from "@modules/order/components/shipping-details"
import React from "react"

type OrderDetailsTemplateProps = {
  order: HttpTypes.StoreOrder
}

const OrderDetailsTemplate: React.FC<OrderDetailsTemplateProps> = ({
  order,
}) => {
  return (
    <div className="flex flex-col justify-center gap-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-ink">Order details</h1>
        <LocalizedClientLink
          href="/account/orders"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-brand-600 underline-offset-4 hover:text-brand-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          data-testid="back-to-overview-button"
        >
          <XMark aria-hidden /> Back to overview
        </LocalizedClientLink>
      </div>
      <div
        className="flex h-full w-full min-w-0 flex-col gap-8 bg-white"
        data-testid="order-details-container"
      >
        <OrderDetails order={order} />
        <OrderProgress order={order} />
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
        <OrderSummary order={order} />
        <div className="flex flex-col gap-y-6">
          <OrderDocuments order={order} />
          <ReorderButton orderId={order.id} />
        </div>
        <OrderClaims key={order.id} order={order} />
        <WriteReview order={order} />
        <Help />
      </div>
    </div>
  )
}

export default OrderDetailsTemplate
