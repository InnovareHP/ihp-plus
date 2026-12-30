"use client"

import { trackShop } from "@lib/data/analytics"
import CheckoutButton from "@modules/checkout/components/checkout-button"
import ShopButton from "@modules/common/components/shop-button"
import { useRouter } from "next/navigation"
import { useEffect, useTransition } from "react"

export interface PageErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function PageError({ error, reset }: PageErrorProps) {
  const router = useRouter()
  const [isRetrying, startRetry] = useTransition()

  // Reports to the analytics service; the digest matches the server log without exposing details.
  useEffect(() => {
    trackShop("shop.page.failed", { digest: error.digest ?? null }).catch(
      () => {}
    )
  }, [error])

  // reset() alone re-renders the failed server result, so the page is fetched again too.
  const retry = () =>
    startRetry(() => {
      router.refresh()
      reset()
    })

  return (
    <div className="shop-container flex flex-col items-start gap-y-4 py-24 small:py-32">
      <div role="alert" className="flex flex-col gap-y-4">
        <h1 className="shop-display text-[48px] text-ink small:text-[64px]">
          This page didn&apos;t load
        </h1>
        <p className="max-w-[32rem] text-base text-ink-muted">
          Something went wrong on our side. Try again in a moment. Anything you
          added to your cart is still there.
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <CheckoutButton onClick={retry} isLoading={isRetrying}>
          Try again
        </CheckoutButton>
        <ShopButton href="/" variant="outline">
          Back to the shop
        </ShopButton>
      </div>
    </div>
  )
}
