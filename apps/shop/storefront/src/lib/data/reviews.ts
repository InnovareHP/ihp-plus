"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "./cookies"

type Review = { rating: number; comment: string; photo?: string | null }

export type Rating = { count: number; average: number }

/** Star ratings by product id; products without reviews, or a shop that can't answer, are left out. */
export async function readRatings(
  productIds: string[]
): Promise<Record<string, Rating>> {
  if (!productIds.length) return {}
  return sdk.client
    .fetch<{ ratings: Record<string, Rating> }>("/store/reviews", {
      query: { product_ids: productIds.join(",") },
      next: { revalidate: 300 },
      cache: "force-cache",
    })
    .then(({ ratings }) => ratings ?? {})
    .catch(() => ({}))
}

export async function readReviews(product: string, offset: number) {
  return sdk.client.fetch<{
    count: number
    reviews: (Review & { id: string })[]
  }>("/store/reviews/" + encodeURIComponent(product), {
    query: { offset },
    cache: "no-store",
  })
}

export async function submitReview(
  product: string,
  body: Review & { orderId: string }
) {
  try {
    await sdk.client.fetch("/store/reviews/" + encodeURIComponent(product), {
      method: "POST",
      headers: await getAuthHeaders(),
      body,
    })
    return "Published. Thank you for your review!"
  } catch (error) {
    return (error as { status?: number }).status === 409
      ? "You already reviewed this product."
      : "Could not publish. Check that you’re signed in and try again."
  }
}
