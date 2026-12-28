"use client"

import { reorder } from "@lib/data/cart"
import { useParams, useRouter } from "next/navigation"
import { useState } from "react"

export default function ReorderButton({ orderId }: { orderId: string }) {
  const router = useRouter()
  const countryCode = useParams().countryCode as string
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = async () => {
    setPending(true)
    setError(null)
    const message = await reorder(orderId, countryCode).catch(
      () => "We couldn't add this order to your cart. Try again."
    )
    setPending(false)
    if (message) {
      setError(message)
      return
    }
    router.push(`/${countryCode}/cart`)
  }

  return (
    <div className="flex flex-col gap-y-1">
      <button
        type="button"
        onClick={run}
        disabled={pending}
        aria-busy={pending}
        className="inline-flex min-h-[44px] w-fit items-center justify-center rounded-base border border-ink px-[22px] text-sm font-semibold uppercase text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-[#d9d9d9] disabled:text-ink-muted disabled:hover:bg-transparent motion-reduce:transition-none"
      >
        {pending ? "Adding to cart…" : "Order these again"}
      </button>
      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}
    </div>
  )
}
