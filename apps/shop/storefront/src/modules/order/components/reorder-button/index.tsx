"use client"

import { reorder } from "@lib/data/cart"
import { Button } from "@medusajs/ui"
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
      <Button variant="secondary" onClick={run} isLoading={pending}>
        Order these again
      </Button>
      {error && (
        <p role="alert" className="text-small-regular text-ui-fg-error">
          {error}
        </p>
      )}
    </div>
  )
}
