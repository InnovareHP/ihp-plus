import ShopButton from "@modules/common/components/shop-button"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Account closed",
  description: "Your IHP+ Print Shop account is closed.",
  robots: { index: false },
}

export default function AccountClosedPage() {
  return (
    <div className="content-container flex justify-center py-12 small:py-16">
      <div className="flex w-full max-w-[480px] flex-col gap-y-8 rounded-[10px] border border-[#d9d9d9] bg-white p-5 xsmall:p-8">
        <div className="flex flex-col gap-y-3">
          <h1 className="shop-display text-[40px] text-ink small:text-[48px]">
            Your account is closed
          </h1>
          <p className="text-base text-ink-muted">
            We&apos;ve deleted your sign-in, saved addresses and profile, and
            emailed you a confirmation. Your past orders and invoices stay on
            our records.
          </p>
        </div>
        <div className="flex flex-col gap-3 xsmall:flex-row xsmall:flex-wrap">
          <ShopButton href="/store">Keep shopping as a guest</ShopButton>
          <ShopButton href="/track-order" variant="outline">
            Track a past order
          </ShopButton>
        </div>
      </div>
    </div>
  )
}
