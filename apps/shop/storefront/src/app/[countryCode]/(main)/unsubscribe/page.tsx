import UnsubscribeForm from "@modules/common/components/unsubscribe-form"
import { Heading, Text } from "@medusajs/ui"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Unsubscribe",
  description: "Stop cart reminder emails.",
  robots: { index: false },
}

type Props = {
  searchParams: Promise<{ t?: string }>
}

export default async function UnsubscribePage(props: Props) {
  const { t } = await props.searchParams

  return (
    <div className="content-container max-w-md w-full py-16 flex flex-col gap-y-6">
      <div className="flex flex-col gap-y-2">
        <Heading level="h1" className="text-3xl-regular text-ui-fg-base">
          Unsubscribe from cart reminders
        </Heading>
        <Text className="txt-medium text-ui-fg-subtle">
          We'll stop emailing you about items left in your cart. Emails about
          orders you place still arrive.
        </Text>
      </div>
      {t ? (
        <UnsubscribeForm token={t} />
      ) : (
        <Text className="txt-medium text-ui-fg-base">
          This link is incomplete. Use the unsubscribe link from your latest
          email.
        </Text>
      )}
    </div>
  )
}
