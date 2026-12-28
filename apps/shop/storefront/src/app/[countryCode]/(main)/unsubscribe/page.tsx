import UnsubscribeForm from "@modules/common/components/unsubscribe-form"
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
    <div className="shop-container flex w-full max-w-[640px] flex-col gap-y-8 pb-16 pt-12 small:pt-16">
      <div className="flex flex-col gap-y-3">
        <h1 className="shop-display break-words text-[40px] text-ink small:text-[56px]">
          Unsubscribe from cart reminders
        </h1>
        <p className="text-base text-ink-muted">
          We'll stop emailing you about items left in your cart. Emails about
          orders you place still arrive.
        </p>
      </div>
      {t ? (
        <UnsubscribeForm token={t} />
      ) : (
        <p className="rounded-[10px] bg-mint-100 p-5 text-base text-ink">
          This link is incomplete. Use the unsubscribe link from your latest
          email.
        </p>
      )}
    </div>
  )
}
