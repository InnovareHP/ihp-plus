"use client"

import { getOrSetCart } from "@lib/data/cart"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

/** Moves the cart into the URL country's region so /ph/cart is priced in pesos. */
const SyncCartRegion = ({ countryCode }: { countryCode: string }) => {
  const router = useRouter()

  // Syncs with the Medusa cart; only a server action may revalidate the cart cache, not a page render.
  useEffect(() => {
    getOrSetCart(countryCode)
      .then(() => router.refresh())
      .catch((error) => console.error("Could not move the cart region", error))
  }, [countryCode, router])

  return null
}

export default SyncCartRegion
