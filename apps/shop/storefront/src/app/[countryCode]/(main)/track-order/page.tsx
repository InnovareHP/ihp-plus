import TrackOrderForm from "@modules/order/components/track-order-form"
import { Heading, Text } from "@medusajs/ui"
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
    <div className="content-container max-w-md w-full py-16 flex flex-col gap-y-6">
      <div className="flex flex-col gap-y-2">
        <Heading level="h1" className="text-3xl-regular text-ui-fg-base">
          Track your order
        </Heading>
        <Text className="txt-medium text-ui-fg-subtle">
          Your order number is in the confirmation email, for example #1042.
        </Text>
      </div>
      <TrackOrderForm countryCode={countryCode} />
    </div>
  )
}
