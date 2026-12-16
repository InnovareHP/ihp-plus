"use server"

import { sdk } from "@lib/config"

export type ShippingRate = {
  amount?: number
  free_over?: number | null
  days_min?: number
  days_max?: number
} | null
export type ShopSettings = {
  design_fees: Record<string, number>
  shipping: { standard: ShippingRate; rush: ShippingRate }
}

/** The design fee and US delivery rates staff set in the portal; null when the shop can't be reached. */
export async function getShopSettings(): Promise<ShopSettings | null> {
  return sdk.client
    .fetch<ShopSettings>("/store/shop-settings", {
      next: { revalidate: 60 },
    })
    .catch(() => null)
}
