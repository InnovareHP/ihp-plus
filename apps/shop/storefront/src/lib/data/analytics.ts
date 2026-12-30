"use server"

import { cookies as nextCookies } from "next/headers"

// Same names as the portal's apps/web/src/lib/analytics.ts events: feature.object.action.
export type ShopEvent =
  | "shop.product.viewed"
  | "shop.cart.item_added"
  | "shop.checkout.started"
  | "shop.order.placed"
  | "shop.page.failed"
  | "shop.checkout.step_viewed"
  | "shop.payment.failed"
  | "shop.quote.requested"
  | "shop.quote.failed"
  | "shop.search.empty"

/**
 * Sends a funnel event to PostHog's capture API from the server, keyed by the visitor's anonymous
 * cache-id cookie, so it needs no client script; does nothing without POSTHOG_KEY and never throws.
 */
export async function trackShop(
  event: ShopEvent,
  properties: Record<string, string | number | boolean | null> = {}
) {
  const key = process.env.POSTHOG_KEY
  if (!key) return
  try {
    const visitor = (await nextCookies()).get("_medusa_cache_id")?.value
    if (!visitor) return
    await fetch(
      `${process.env.POSTHOG_HOST ?? "https://us.i.posthog.com"}/capture/`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          api_key: key,
          event,
          distinct_id: visitor,
          properties: { ...properties, $process_person_profile: false },
        }),
        signal: AbortSignal.timeout(2000),
        cache: "no-store",
      }
    )
  } catch {
    // Analytics must never break a purchase.
  }
}
