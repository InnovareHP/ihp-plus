"use server"

import { needsState } from "@lib/util/address"
import { sdk } from "@lib/config"
import { fileLink, type Design, type DesignFile } from "@lib/util/design"
import medusaError from "@lib/util/medusa-error"
import { actionMessage, type ActionResult } from "@lib/util/action-message"
import { HttpTypes } from "@medusajs/types"
import { revalidateTag } from "next/cache"
import { redirect } from "next/navigation"
import {
  getAuthHeaders,
  getCacheOptions,
  getCacheTag,
  getCartId,
  removeCartId,
  setCartId,
} from "./cookies"
import { getRegion } from "./regions"
import { getLocale } from "@lib/data/locale-actions"
import { trackShop } from "./analytics"
import { normalizePhone } from "@lib/util/phone"

/**
 * Retrieves a cart by its ID. If no ID is provided, it will use the cart ID from the cookies.
 * @param cartId - optional - The ID of the cart to retrieve.
 * @returns The cart object if found, or null if not found.
 */
export async function retrieveCart(cartId?: string, fields?: string) {
  const id = cartId || (await getCartId())
  fields ??=
    "*items, *region, *items.product, *items.variant, *items.thumbnail, *items.metadata, +items.total, *promotions, +shipping_methods.name"

  if (!id) {
    return null
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("carts")),
  }

  return await sdk.client
    .fetch<HttpTypes.StoreCartResponse>(`/store/carts/${id}`, {
      method: "GET",
      query: {
        fields,
      },
      headers,
      next,
      cache: "force-cache",
    })
    .then(({ cart }: { cart: HttpTypes.StoreCart }) => cart)
    .catch(() => null)
}

export async function getOrSetCart(countryCode: string) {
  const region = await getRegion(countryCode)

  if (!region) {
    throw new Error(`Region not found for country code: ${countryCode}`)
  }

  let cart = await retrieveCart(undefined, "id,region_id")

  const headers = {
    ...(await getAuthHeaders()),
  }

  if (!cart) {
    const locale = await getLocale()
    const cartResp = await sdk.store.cart.create(
      { region_id: region.id, locale: locale || undefined },
      {},
      headers
    )
    cart = cartResp.cart

    await setCartId(cart.id)

    const cartCacheTag = await getCacheTag("carts")
    revalidateTag(cartCacheTag)
  }

  if (cart && cart?.region_id !== region.id) {
    await sdk.store.cart.update(cart.id, { region_id: region.id }, {}, headers)
    const cartCacheTag = await getCacheTag("carts")
    revalidateTag(cartCacheTag)
  }

  return cart
}

export async function updateCart(data: HttpTypes.StoreUpdateCart) {
  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("No existing cart found, please create one before updating")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.cart
    .update(cartId, data, {}, headers)
    .then(async ({ cart }: { cart: HttpTypes.StoreCart }) => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag)

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag)

      return cart
    })
    .catch(medusaError)
}

type NewLine = {
  variantId: string
  quantity: number
  countryCode: string
  metadata?: Record<string, unknown>
}

export async function addToCart(line: NewLine) {
  await createLine(line)
  const design = line.metadata?.design as { kind?: string } | undefined
  await trackShop("shop.cart.item_added", {
    variant_id: line.variantId,
    quantity: line.quantity,
    design: design?.kind ?? null,
  })
}

async function createLine({
  variantId,
  quantity,
  countryCode,
  metadata,
}: NewLine) {
  if (!variantId) {
    throw new Error("Missing variant ID when adding to cart")
  }

  const cart = await getOrSetCart(countryCode)

  if (!cart) {
    throw new Error("Error retrieving or creating cart")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const design = metadata?.design as { kind?: string } | undefined
  // A design request carries a fee the store route cannot price, so the shop API adds both lines.
  const add =
    design?.kind === "request"
      ? sdk.client.fetch(`/store/carts/${cart.id}/design-requests`, {
          method: "POST",
          body: { variant_id: variantId, quantity, metadata },
          headers,
        })
      : sdk.store.cart.createLineItem(
          cart.id,
          { variant_id: variantId, quantity, metadata },
          {},
          headers
        )

  await add
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag)

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag)
    })
    .catch(medusaError)
}

/** Swaps the artwork or brief on a cart line, keeping the product, options and quantity. */
export async function changeDesign({
  lineId,
  design,
  countryCode,
}: {
  lineId: string
  design: Design
  countryCode: string
}): Promise<ActionResult> {
  const failed = "We couldn't change the design. Try again."
  const cartId = await getCartId()
  const cart = cartId
    ? await retrieveCart(
        cartId,
        "items.id,items.quantity,items.variant_id,items.metadata"
      )
    : null
  const line = cart?.items?.find((item) => item.id === lineId)
  if (!cartId || !line?.variant_id) {
    return { error: "This item is no longer in your cart. Refresh the page." }
  }
  const current = line.metadata?.design as
    | { kind?: string; ref?: string }
    | undefined

  // The design-service fee comes and goes with a request, so switching kinds replaces the line.
  if ((design.kind === "request") !== (current?.kind === "request")) {
    try {
      await createLine({
        variantId: line.variant_id,
        quantity: line.quantity,
        countryCode,
        metadata: { ...line.metadata, design },
      })
    } catch (error) {
      return { error: actionMessage(error, failed) }
    }
    try {
      await deleteLineItem(lineId)
    } catch {
      return {
        error:
          "Your new design was added, but the old item is still in your cart. Remove the old one before you check out.",
      }
    }
    return { error: null }
  }

  try {
    await sdk.store.cart.updateLineItem(
      cartId,
      lineId,
      {
        quantity: line.quantity,
        metadata: {
          ...line.metadata,
          // The ref ties a request to the fee already paid for in this cart.
          design: current?.ref ? { ...design, ref: current.ref } : design,
        },
      },
      {},
      { ...(await getAuthHeaders()) }
    )
  } catch (error) {
    return { error: actionMessage(error, failed) }
  }
  revalidateTag(await getCacheTag("carts"))
  return { error: null }
}

export async function updateLineItem({
  lineId,
  quantity,
}: {
  lineId: string
  quantity: number
}) {
  if (!lineId) {
    throw new Error("Missing lineItem ID when updating line item")
  }

  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("Missing cart ID when updating line item")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  await sdk.store.cart
    .updateLineItem(cartId, lineId, { quantity }, {}, headers)
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag)

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag)
    })
    .catch(medusaError)
}

export async function deleteLineItem(lineId: string) {
  if (!lineId) {
    throw new Error("Missing lineItem ID when deleting line item")
  }

  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("Missing cart ID when deleting line item")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  // A design request and its fee go together, so removing either removes both.
  const items =
    (await retrieveCart(cartId, "items.id,items.metadata"))?.items ?? []
  const line = items.find((item) => item.id === lineId)
  const ref =
    (line?.metadata?.design as { ref?: string } | undefined)?.ref ??
    (line?.metadata?.design_fee_for as string | undefined)
  const lineIds = ref
    ? items
        .filter(
          (item) =>
            item.metadata?.design_fee_for === ref ||
            (item.metadata?.design as { ref?: string } | undefined)?.ref === ref
        )
        .map((item) => item.id)
    : [lineId]

  // One at a time: the shop locks the cart per change and fails a second delete sent alongside.
  const deleteAll = async () => {
    for (const id of lineIds) {
      await sdk.store.cart.deleteLineItem(cartId, id, {}, headers)
    }
  }

  await deleteAll()
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag)

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag)
    })
    .catch(medusaError)
}

export async function setShippingMethod({
  cartId,
  shippingMethodId,
}: {
  cartId: string
  shippingMethodId: string
}): Promise<ActionResult> {
  const headers = {
    ...(await getAuthHeaders()),
  }

  try {
    await sdk.store.cart.addShippingMethod(
      cartId,
      { option_id: shippingMethodId },
      {},
      headers
    )
  } catch (error) {
    return {
      error: actionMessage(
        error,
        "We couldn't set that shipping option. Try again."
      ),
    }
  }
  revalidateTag(await getCacheTag("carts"))
  return { error: null }
}

export async function initiatePaymentSession(
  cart: HttpTypes.StoreCart,
  data: HttpTypes.StoreInitializePaymentSession
): Promise<ActionResult> {
  const headers = {
    ...(await getAuthHeaders()),
  }

  try {
    await sdk.store.payment.initiatePaymentSession(cart, data, {}, headers)
  } catch (error) {
    return {
      error: actionMessage(
        error,
        "We couldn't start the payment. Try again, or choose another method."
      ),
    }
  }
  revalidateTag(await getCacheTag("carts"))
  return { error: null }
}

export async function applyPromotions(codes: string[]) {
  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("No existing cart found")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.cart
    .update(cartId, { promo_codes: codes }, {}, headers)
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag)

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag)
    })
    .catch(medusaError)
}

export async function applyGiftCard(code: string) {
  //   const cartId = getCartId()
  //   if (!cartId) return "No cartId cookie found"
  //   try {
  //     await updateCart(cartId, { gift_cards: [{ code }] }).then(() => {
  //       revalidateTag("cart")
  //     })
  //   } catch (error: any) {
  //     throw error
  //   }
}

export async function removeDiscount(code: string) {
  // const cartId = getCartId()
  // if (!cartId) return "No cartId cookie found"
  // try {
  //   await deleteDiscount(cartId, code)
  //   revalidateTag("cart")
  // } catch (error: any) {
  //   throw error
  // }
}

export async function removeGiftCard(
  codeToRemove: string,
  giftCards: any[]
  // giftCards: GiftCard[]
) {
  //   const cartId = getCartId()
  //   if (!cartId) return "No cartId cookie found"
  //   try {
  //     await updateCart(cartId, {
  //       gift_cards: [...giftCards]
  //         .filter((gc) => gc.code !== codeToRemove)
  //         .map((gc) => ({ code: gc.code })),
  //     }).then(() => {
  //       revalidateTag("cart")
  //     })
  //   } catch (error: any) {
  //     throw error
  //   }
}

export async function submitPromotionForm(
  currentState: unknown,
  formData: FormData
) {
  const code = formData.get("code") as string
  try {
    await applyPromotions([code])
  } catch (e: any) {
    return e.message
  }
}

// Thrown inside setAddresses' try, so the reason lands next to the address form.
function phoneOrThrow(raw: FormDataEntryValue | null, required = false) {
  const { phone, error } = normalizePhone(raw)
  if (error) throw new Error(error)
  // DHL and FedEx call the recipient when a delivery runs into trouble.
  if (required && !phone) {
    throw new Error(
      "Enter a phone number so the carrier can reach you about the delivery."
    )
  }
  return phone
}

// TODO: Pass a POJO instead of a form entity here
export async function setAddresses(currentState: unknown, formData: FormData) {
  try {
    if (!formData) {
      throw new Error("No form data found when setting addresses")
    }
    const cartId = await getCartId()
    if (!cartId) {
      throw new Error("No existing cart found when setting addresses")
    }

    const data = {
      shipping_address: {
        first_name: formData.get("shipping_address.first_name"),
        last_name: formData.get("shipping_address.last_name"),
        address_1: String(
          formData.get("shipping_address.address_1") ?? ""
        ).trim(),
        address_2: formData.get("shipping_address.address_2") ?? "",
        company: formData.get("shipping_address.company"),
        postal_code: formData.get("shipping_address.postal_code"),
        city: formData.get("shipping_address.city"),
        country_code: formData.get("shipping_address.country_code"),
        province: formData.get("shipping_address.province"),
        phone: phoneOrThrow(formData.get("shipping_address.phone"), true),
      },
      email: formData.get("email"),
    } as any

    const sameAsBilling = formData.get("same_as_billing")
    if (sameAsBilling === "on") data.billing_address = data.shipping_address

    if (sameAsBilling !== "on")
      data.billing_address = {
        first_name: formData.get("billing_address.first_name"),
        last_name: formData.get("billing_address.last_name"),
        address_1: String(
          formData.get("billing_address.address_1") ?? ""
        ).trim(),
        address_2: formData.get("billing_address.address_2") ?? "",
        company: formData.get("billing_address.company"),
        postal_code: formData.get("billing_address.postal_code"),
        city: formData.get("billing_address.city"),
        country_code: formData.get("billing_address.country_code"),
        province: formData.get("billing_address.province"),
        phone: phoneOrThrow(formData.get("billing_address.phone")),
      }
    for (const address of [data.shipping_address, data.billing_address]) {
      if (needsState(address.country_code) && !address.province?.trim())
        throw new Error("Enter the state so the address is complete.")
    }
    await updateCart(data)
  } catch (e: any) {
    return e.message
  }

  redirect(
    `/${formData.get("shipping_address.country_code")}/checkout?step=delivery`
  )
}

/**
 * Places an order for a cart. If no cart ID is provided, it will use the cart ID from the cookies.
 * @param cartId - optional - The ID of the cart to place an order for.
 * @returns The cart object if the order was successful, or null if not.
 */
export async function placeOrder(cartId?: string): Promise<ActionResult> {
  const failed =
    "We couldn't place your order. Check your payment details and try again."
  const id = cartId || (await getCartId())

  if (!id) {
    return { error: "Your cart has expired. Refresh the page and try again." }
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  let cartRes: HttpTypes.StoreCompleteCartResponse
  try {
    cartRes = await sdk.store.cart.complete(id, {}, headers)
  } catch (error) {
    await trackShop("shop.payment.failed", { reason: "order_error" })
    return { error: actionMessage(error, failed) }
  }
  revalidateTag(await getCacheTag("carts"))

  // Medusa answers a failed completion (e.g. a declined payment) with the cart and an error.
  if (cartRes.type !== "order") {
    await trackShop("shop.payment.failed", { reason: "order_refused" })
    return { error: cartRes.error?.message || failed }
  }

  await trackShop("shop.order.placed", {
    order_id: cartRes.order.id,
    value: cartRes.order.total,
    currency: cartRes.order.currency_code,
  })
  // A pickup or digital-only order has no shipping address to take the country from.
  const countryCode = (
    cartRes.order.shipping_address?.country_code ||
    cartRes.order.billing_address?.country_code ||
    "us"
  ).toLowerCase()

  revalidateTag(await getCacheTag("orders"))

  await removeCartId()
  // redirect() throws to navigate, so it stays outside the try blocks above.
  redirect(`/${countryCode}/order/${cartRes.order.id}/confirmed`)
}

/**
 * Updates the countrycode param and revalidates the regions cache
 * @param regionId
 * @param countryCode
 */
export async function updateRegion(countryCode: string, currentPath: string) {
  const cartId = await getCartId()
  const region = await getRegion(countryCode)

  if (!region) {
    throw new Error(`Region not found for country code: ${countryCode}`)
  }

  if (cartId) {
    await updateCart({ region_id: region.id })
    const cartCacheTag = await getCacheTag("carts")
    revalidateTag(cartCacheTag)
  }

  const regionCacheTag = await getCacheTag("regions")
  revalidateTag(regionCacheTag)

  const productsCacheTag = await getCacheTag("products")
  revalidateTag(productsCacheTag)

  redirect(`/${countryCode}${currentPath}`)
}

export async function listCartOptions() {
  const cartId = await getCartId()
  const headers = {
    ...(await getAuthHeaders()),
  }
  const next = {
    ...(await getCacheOptions("shippingOptions")),
  }

  return await sdk.client.fetch<{
    shipping_options: HttpTypes.StoreCartShippingOption[]
  }>("/store/shipping-options", {
    query: { cart_id: cartId },
    next,
    headers,
    cache: "force-cache",
  })
}

/** Puts a past order's items back in the cart with the same design; returns a message if any could not be added. */
export async function reorder(
  orderId: string,
  countryCode: string
): Promise<string | null> {
  const { retrieveOrder } = await import("./orders")
  const order = await retrieveOrder(orderId)
  const proof = order.metadata?.proof as
    | { status?: string; files?: DesignFile[] }
    | undefined
  const approvedFiles = proof?.status === "approved" ? proof.files ?? [] : []
  let designed = 0

  const failed: string[] = []
  for (const item of order.items ?? []) {
    // Design-service fees have no variant; a design request brings its own fee if needed.
    if (!item.variant_id) continue
    const design = item.metadata?.design as
      | { kind?: string; files?: unknown[]; brief?: string; link?: string }
      | undefined
    // The approved proof is the finished artwork, so a designed item reorders without a new design fee.
    const nextDesign =
      design?.kind === "request" && approvedFiles.length
        ? {
            kind: "upload",
            files: [],
            // Staff send one proof file per designed item, in item order; fewer files share the last.
            link: fileLink(
              approvedFiles[Math.min(designed++, approvedFiles.length - 1)]!
            ),
            brief: `Reprint of the design approved on order #${order.display_id}.`,
          }
        : design && { ...design, ref: undefined }
    try {
      await addToCart({
        variantId: item.variant_id,
        quantity: item.quantity,
        countryCode,
        metadata: { design: nextDesign },
      })
    } catch (error) {
      failed.push(
        `${item.product_title ?? item.title}: ${(error as Error).message}`
      )
    }
  }
  return failed.length
    ? `Some items could not be added again. ${failed.join(" ")}`
    : null
}
