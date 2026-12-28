import { Metadata } from "next"

import OrderOverview from "@modules/account/components/order-overview"
import { notFound } from "next/navigation"
import { listOrders } from "@lib/data/orders"
import TransferRequestForm from "@modules/account/components/transfer-request-form"

export const metadata: Metadata = {
  title: "Orders",
  description: "Overview of your previous orders.",
}

export default async function Orders() {
  const orders = await listOrders()

  if (!orders) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-3">
        <h1 className="shop-display text-[40px] text-ink small:text-[48px]">
          Orders
        </h1>
        <p className="max-w-prose text-base text-ink-muted">
          View your previous orders, follow their status and download your
          invoices.
        </p>
      </div>
      <div>
        <OrderOverview orders={orders} />
        <div className="my-12 border-t-2 border-[#d9d9d9]" />
        <TransferRequestForm />
      </div>
    </div>
  )
}
