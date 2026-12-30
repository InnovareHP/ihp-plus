"use client"

import { trackShop, type ShopEvent } from "@lib/data/analytics"
import { useEffect } from "react"

export interface TrackViewProps {
  event: ShopEvent
  /** Reported with the event, and again whenever it changes. */
  name: string
  value: string
}

/** Reports that a server-rendered state was actually seen, which a prefetch is not. */
export default function TrackView({ event, name, value }: TrackViewProps) {
  // Reports to the analytics service.
  useEffect(() => {
    trackShop(event, { [name]: value }).catch(() => {})
  }, [event, name, value])
  return null
}
