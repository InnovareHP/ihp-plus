import TrackOrderForm from "@modules/order/components/track-order-form"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Track your order",
  description: "Find an order with its number and the email you used.",
}

type Props = {
  params: Promise<{ countryCode: string }>
}

export default async function TrackOrderPage(props: Props) {
  const { countryCode } = await props.params

  return (
    <div className="shop-container flex w-full max-w-[560px] flex-col gap-y-8 pb-16 pt-12 small:pt-16">
      <div className="flex flex-col gap-y-3">
        <h1 className="shop-display text-[48px] text-ink small:text-[64px]">
          Track your order
        </h1>
        <p className="text-base text-ink-muted">
          Your order number is in the confirmation email, for example #1042.
        </p>
      </div>
      <TrackOrderForm countryCode={countryCode} />
    </div>
  )
}
