"use server"

import { sdk } from "@lib/config"
import { trackShop } from "./analytics"
import { normalizePhone } from "@lib/util/phone"

export type QuoteState = { error: string | null; sent: boolean }

const FIELDS = [
  "name",
  "email",
  "company",
  "phone",
  "product",
  "quantity",
  "details",
] as const

/** Sends a bulk or custom-size quote request to the team by email. */
export async function requestQuote(
  _state: QuoteState,
  formData: FormData
): Promise<QuoteState> {
  const body = Object.fromEntries(
    FIELDS.map((field) => [field, String(formData.get(field) ?? "").trim()])
  )
  const { phone, error: phoneError } = normalizePhone(body.phone)
  if (phoneError) {
    await trackShop("shop.quote.failed", { reason: "phone" })
    return { error: phoneError, sent: false }
  }
  body.phone = phone
  if (!body.name || !body.email || body.details.length < 10) {
    await trackShop("shop.quote.failed", { reason: "incomplete" })
    return {
      error:
        "Enter your name, email, and at least a sentence about what you need.",
      sent: false,
    }
  }
  try {
    await sdk.client.fetch("/store/quotes", {
      method: "POST",
      body,
      cache: "no-store",
    })
  } catch (error) {
    await trackShop("shop.quote.failed", { reason: "server" })
    const message = (error as { message?: string }).message
    return {
      error: message ?? "We couldn't send your request. Try again in a minute.",
      sent: false,
    }
  }
  await trackShop("shop.quote.requested", {
    has_product: !!body.product,
    has_quantity: !!body.quantity,
  })
  return { error: null, sent: true }
}
