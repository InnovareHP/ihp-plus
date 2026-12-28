import ShopButton from "@modules/common/components/shop-button"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "404",
  description: "Something went wrong",
}

export default async function NotFound() {
  return (
    <div className="content-container flex min-h-[calc(100vh-64px)] flex-col items-center justify-center gap-4 text-center">
      <h1 className="shop-display text-[48px] text-ink small:text-[64px]">
        Page not found
      </h1>
      <p className="text-base text-ink-muted">
        The page you tried to access does not exist.
      </p>
      <ShopButton href="/">Go to the shop</ShopButton>
    </div>
  )
}
