import { retrieveOrder } from "@lib/data/orders"
import OrderStatusTemplate from "@modules/order/templates/order-status-template"
import { Metadata } from "next"
import { notFound } from "next/navigation"

type Props = {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = {
  title: "Your order",
  description: "Where your order is and how to track it.",
  robots: { index: false },
}

// The link in every order email lands here, so it opens without an account.
export default async function OrderStatusPage(props: Props) {
  const { id } = await props.params
  const order = await retrieveOrder(id).catch(() => null)

  if (!order) {
    notFound()
  }

  return <OrderStatusTemplate order={order} />
}
