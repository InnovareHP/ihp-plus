"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"
import { getAuthHeaders, getCacheOptions } from "./cookies"
import { HttpTypes } from "@medusajs/types"
import { redirect } from "next/navigation"

export const retrieveOrder = async (id: string) => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  // Shipping and delivery are recorded from the portal, which cannot revalidate a cache, so
  // both reads are uncached.
  const [order, tracking] = await Promise.all([
    sdk.client
      .fetch<HttpTypes.StoreOrderResponse>(`/store/orders/${id}`, {
        method: "GET",
        query: {
          fields:
            "+status,+payment_status,*payment_collections.payments,*items,*items.metadata,*items.variant,*items.product",
        },
        headers,
        cache: "no-store",
      })
      .then(({ order }) => order)
      .catch((err) => medusaError(err)),
    // Medusa's store order route drops tracking labels, so the shop serves them separately.
    sdk.client
      .fetch<{
        fulfillments: HttpTypes.StoreOrder["fulfillments"]
        proof?: unknown
      }>(`/store/order-tracking/${id}`, {
        method: "GET",
        headers,
        cache: "no-store",
      })
      .catch(() => ({ fulfillments: [], proof: null })),
  ])
  return {
    ...order,
    fulfillments: tracking.fulfillments,
    metadata: { ...order.metadata, proof: tracking.proof ?? null },
  } as HttpTypes.StoreOrder
}

/** Approves the order's proof or sends the customer's change notes; returns a plain error message. */
export async function answerProof(
  orderId: string,
  action: "approve" | "changes",
  feedback = ""
): Promise<string | null> {
  return sdk.client
    .fetch(`/store/orders/${orderId}/proof`, {
      method: "POST",
      body: { action, feedback },
      headers: { ...(await getAuthHeaders()) },
    })
    .then(() => null)
    .catch(
      (err: { message?: string }) =>
        err.message ?? "We couldn't save your answer. Try again."
    )
}

export const listOrders = async (
  limit: number = 10,
  offset: number = 0,
  filters?: Record<string, any>
) => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("orders")),
  }

  return sdk.client
    .fetch<HttpTypes.StoreOrderListResponse>(`/store/orders`, {
      method: "GET",
      query: {
        limit,
        offset,
        order: "-created_at",
        fields: "*items,+items.metadata,*items.variant,*items.product",
        ...filters,
      },
      headers,
      next,
      cache: "force-cache",
    })
    .then(({ orders }) => orders)
    .catch((err) => medusaError(err))
}

export const createTransferRequest = async (
  state: {
    success: boolean
    error: string | null
    order: HttpTypes.StoreOrder | null
  },
  formData: FormData
): Promise<{
  success: boolean
  error: string | null
  order: HttpTypes.StoreOrder | null
}> => {
  const id = formData.get("order_id") as string

  if (!id) {
    return { success: false, error: "Order ID is required", order: null }
  }

  const headers = await getAuthHeaders()

  return await sdk.store.order
    .requestTransfer(
      id,
      {},
      {
        fields: "id, email",
      },
      headers
    )
    .then(({ order }) => ({ success: true, error: null, order }))
    .catch((err) => ({ success: false, error: err.message, order: null }))
}

export const acceptTransferRequest = async (id: string, token: string) => {
  const headers = await getAuthHeaders()

  return await sdk.store.order
    .acceptTransfer(id, { token }, {}, headers)
    .then(({ order }) => ({ success: true, error: null, order }))
    .catch((err) => ({ success: false, error: err.message, order: null }))
}

export const declineTransferRequest = async (id: string, token: string) => {
  const headers = await getAuthHeaders()

  return await sdk.store.order
    .declineTransfer(id, { token }, {}, headers)
    .then(({ order }) => ({ success: true, error: null, order }))
    .catch((err) => ({ success: false, error: err.message, order: null }))
}

export type LookupState = { error: string | null }

/** Finds a guest's order by its number and email, then opens its tracking page. */
export async function lookupOrder(
  _state: LookupState,
  formData: FormData
): Promise<LookupState> {
  const orderNumber = String(formData.get("order_number") ?? "").trim()
  const email = String(formData.get("email") ?? "").trim()
  const countryCode = String(formData.get("country_code") ?? "us")
  if (!orderNumber || !email) {
    return { error: "Enter your order number and the email you ordered with." }
  }

  let found: { order_id: string; country_code: string | null }
  try {
    found = await sdk.client.fetch(`/store/order-lookup`, {
      method: "POST",
      body: { order_number: orderNumber, email },
      cache: "no-store",
    })
  } catch (error) {
    const status = (error as { status?: number }).status
    return {
      error:
        status === 404 || status === 400
          ? "No order matches that number and email. Check both and try again."
          : status === 429
          ? "Too many tries for this email. Try again in an hour."
          : "We couldn't look up your order just now. Try again in a minute.",
    }
  }
  redirect(`/${found.country_code || countryCode}/order/${found.order_id}`)
}
