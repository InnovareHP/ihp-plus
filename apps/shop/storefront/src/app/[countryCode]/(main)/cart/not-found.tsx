import { Metadata } from "next"

import ShopButton from "@modules/common/components/shop-button"

export const metadata: Metadata = {
  title: "404",
  description: "Something went wrong",
}

export default function NotFound() {
  return (
    <div className="shop-container flex flex-col items-start gap-y-4 py-24 small:py-32">
      <h1 className="shop-display text-[48px] text-ink small:text-[64px]">
        Page not found
      </h1>
      <p className="max-w-[32rem] text-base text-ink-muted">
        The page you tried to open doesn&apos;t exist. It may have moved, or the
        link may be mistyped.
      </p>
      <ShopButton href="/" className="mt-4">
        Back to the shop
      </ShopButton>
    </div>
  )
}
