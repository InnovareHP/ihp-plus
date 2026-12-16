import { Heading, Text } from "@medusajs/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Account closed",
  description: "Your IHP+ Print Shop account is closed.",
  robots: { index: false },
}

export default function AccountClosedPage() {
  return (
    <div className="content-container max-w-md w-full py-16 flex flex-col gap-y-6">
      <div className="flex flex-col gap-y-2">
        <Heading level="h1" className="text-3xl-regular text-ui-fg-base">
          Your account is closed
        </Heading>
        <Text className="txt-medium text-ui-fg-subtle">
          We&apos;ve deleted your sign-in, saved addresses and profile, and
          emailed you a confirmation. Your past orders and invoices stay on our
          records.
        </Text>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <LocalizedClientLink
          href="/store"
          className="txt-medium text-ui-fg-interactive hover:underline"
        >
          Keep shopping as a guest
        </LocalizedClientLink>
        <LocalizedClientLink
          href="/track-order"
          className="txt-medium text-ui-fg-interactive hover:underline"
        >
          Track a past order
        </LocalizedClientLink>
      </div>
    </div>
  )
}
