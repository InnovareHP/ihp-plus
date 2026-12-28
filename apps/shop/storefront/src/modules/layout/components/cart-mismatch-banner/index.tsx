"use client"

import { transferCart } from "@lib/data/customer"
import { ExclamationCircleSolid } from "@medusajs/icons"
import { StoreCart, StoreCustomer } from "@medusajs/types"
import { useState } from "react"

function CartMismatchBanner(props: {
  customer: StoreCustomer
  cart: StoreCart
}) {
  const { customer, cart } = props
  const [isPending, setIsPending] = useState(false)
  const [actionText, setActionText] = useState("Run transfer again")

  if (!customer || !!cart.customer_id) {
    return
  }

  const handleSubmit = async () => {
    try {
      setIsPending(true)
      setActionText("Transferring..")

      await transferCart()
    } catch {
      setActionText("Run transfer again")
      setIsPending(false)
    }
  }

  return (
    <div className="bg-brand-100 text-ink">
      <div className="shop-container flex flex-col items-center justify-center gap-x-4 gap-y-2 py-3 text-center text-sm small:flex-row">
        <span className="flex items-center gap-2">
          <ExclamationCircleSolid
            className="shrink-0 text-brand-600"
            aria-hidden="true"
          />
          Something went wrong when we tried to transfer your cart
        </span>
        <button
          type="button"
          className="inline-flex min-h-[44px] items-center justify-center rounded-base border border-ink px-[22px] text-sm font-semibold uppercase text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-[#d9d9d9] disabled:bg-[#d9d9d9] disabled:text-ink-muted motion-reduce:transition-none"
          disabled={isPending}
          onClick={handleSubmit}
        >
          {actionText}
        </button>
      </div>
    </div>
  )
}

export default CartMismatchBanner
