"use server"

import { sdk } from "@lib/config"
import { actionMessage } from "@lib/util/action-message"
import medusaError from "@lib/util/medusa-error"
import { HttpTypes } from "@medusajs/types"
import { revalidateTag } from "next/cache"
import { redirect } from "next/navigation"
import {
  getAuthHeaders,
  getCacheTag,
  getCartId,
  removeAuthToken,
  removeCartId,
  setAuthToken,
} from "./cookies"
import { normalizePhone } from "@lib/util/phone"

export const retrieveCustomer =
  async (): Promise<HttpTypes.StoreCustomer | null> => {
    const authHeaders = await getAuthHeaders()

    if (!authHeaders) return null

    const headers = {
      ...authHeaders,
    }

    return await sdk.client
      .fetch<{ customer: HttpTypes.StoreCustomer }>(`/store/customers/me`, {
        method: "GET",
        query: {
          fields: "*orders",
        },
        headers,
        // Next keeps serving a cached answer when a refresh is refused, so an expired sign-in would never show.
        cache: "no-store",
      })
      .then(({ customer }) => customer)
      .catch(() => null)
  }

export const updateCustomer = async (body: HttpTypes.StoreUpdateCustomer) => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  const updateRes = await sdk.store.customer
    .update(body, {}, headers)
    .then(({ customer }) => customer)
    .catch(medusaError)

  const cacheTag = await getCacheTag("customers")
  revalidateTag(cacheTag)

  return updateRes
}

export async function signup(_currentState: unknown, formData: FormData) {
  const password = formData.get("password") as string
  const { phone, error: phoneError } = normalizePhone(formData.get("phone"))
  if (phoneError) return phoneError
  const customerForm = {
    email: formData.get("email") as string,
    first_name: formData.get("first_name") as string,
    last_name: formData.get("last_name") as string,
    phone,
  }

  try {
    const token = await sdk.auth.register("customer", "emailpass", {
      email: customerForm.email,
      password: password,
    })

    await setAuthToken(token as string)

    const headers = {
      ...(await getAuthHeaders()),
    }

    await sdk.store.customer.create(customerForm, {}, headers)

    const loginToken = await sdk.auth.login("customer", "emailpass", {
      email: customerForm.email,
      password,
    })

    await setAuthToken(loginToken as string)

    const customerCacheTag = await getCacheTag("customers")
    revalidateTag(customerCacheTag)

    await transferCart()

    return null
  } catch (error: any) {
    return actionMessage(error, "We couldn't create your account. Try again.")
  }
}

export async function login(_currentState: unknown, formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  try {
    await sdk.auth
      .login("customer", "emailpass", { email, password })
      .then(async (token) => {
        await setAuthToken(token as string)
        const customerCacheTag = await getCacheTag("customers")
        revalidateTag(customerCacheTag)
      })
  } catch (error: any) {
    return actionMessage(error, "We couldn't sign you in. Try again.")
  }

  try {
    await transferCart()
  } catch (error: any) {
    return actionMessage(
      error,
      "You're signed in, but we couldn't move your cart. Try again."
    )
  }
}

export async function signout(countryCode: string) {
  // An expired token makes the logout call fail, and the shopper must still end up signed out.
  await sdk.auth.logout().catch(() => null)

  await removeAuthToken()

  const customerCacheTag = await getCacheTag("customers")
  revalidateTag(customerCacheTag)

  await removeCartId()

  const cartCacheTag = await getCacheTag("carts")
  revalidateTag(cartCacheTag)

  redirect(`/${countryCode}/account`)
}

export async function transferCart() {
  const cartId = await getCartId()

  if (!cartId) {
    return
  }

  const headers = await getAuthHeaders()

  try {
    await sdk.store.cart.transferCart(cartId, {}, headers)
  } catch (error) {
    // A cached account can outlive its token, so a refused token signs the shopper out instead of failing forever.
    if ((error as { status?: number })?.status !== 401) throw error
    await removeAuthToken()
    revalidateTag(await getCacheTag("customers"))
    return
  }

  const cartCacheTag = await getCacheTag("carts")
  revalidateTag(cartCacheTag)
}

export const addCustomerAddress = async (
  currentState: Record<string, unknown>,
  formData: FormData
): Promise<any> => {
  const isDefaultBilling = (currentState.isDefaultBilling as boolean) || false
  const isDefaultShipping = (currentState.isDefaultShipping as boolean) || false
  const { phone, error: phoneError } = normalizePhone(formData.get("phone"))
  if (phoneError) return { success: false, error: phoneError }

  const address = {
    first_name: formData.get("first_name") as string,
    last_name: formData.get("last_name") as string,
    company: formData.get("company") as string,
    address_1: String(formData.get("address_1") ?? "").trim(),
    address_2: formData.get("address_2") as string,
    city: formData.get("city") as string,
    postal_code: formData.get("postal_code") as string,
    province: formData.get("province") as string,
    country_code: formData.get("country_code") as string,
    phone,
    is_default_billing: isDefaultBilling,
    is_default_shipping: isDefaultShipping,
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.customer
    .createAddress(address, {}, headers)
    .then(async ({ customer }) => {
      const customerCacheTag = await getCacheTag("customers")
      revalidateTag(customerCacheTag)
      return { success: true, error: null }
    })
    .catch((err) => {
      return {
        success: false,
        error: actionMessage(err, "We couldn't save that address. Try again."),
      }
    })
}

export const deleteCustomerAddress = async (
  addressId: string
): Promise<void> => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  await sdk.store.customer
    .deleteAddress(addressId, headers)
    .then(async ({ parent }) => {
      // Removing the default hands the role to the next saved address, so checkout still fills in.
      const left = parent?.addresses ?? []
      const next = left[0]
      if (next && !left.some((a) => a.is_default_shipping)) {
        await sdk.store.customer
          .updateAddress(next.id, { is_default_shipping: true }, {}, headers)
          .catch(() => null)
      }
      const customerCacheTag = await getCacheTag("customers")
      revalidateTag(customerCacheTag)
      return { success: true, error: null }
    })
    .catch((err) => {
      return {
        success: false,
        error: actionMessage(
          err,
          "We couldn't delete that address. Try again."
        ),
      }
    })
}

/** Makes one saved address the default; Medusa clears the previous default itself. */
export async function setDefaultShippingAddress(
  addressId: string
): Promise<{ error: string | null }> {
  try {
    await sdk.store.customer.updateAddress(
      addressId,
      { is_default_shipping: true },
      {},
      { ...(await getAuthHeaders()) }
    )
  } catch {
    return { error: "We couldn't change your default address. Try again." }
  }
  revalidateTag(await getCacheTag("customers"))
  return { error: null }
}

export const updateCustomerAddress = async (
  currentState: Record<string, unknown>,
  formData: FormData
): Promise<any> => {
  const addressId =
    (currentState.addressId as string) || (formData.get("addressId") as string)

  if (!addressId) {
    return { success: false, error: "Address ID is required" }
  }

  const address = {
    first_name: formData.get("first_name") as string,
    last_name: formData.get("last_name") as string,
    company: formData.get("company") as string,
    address_1: String(formData.get("address_1") ?? "").trim(),
    address_2: formData.get("address_2") as string,
    city: formData.get("city") as string,
    postal_code: formData.get("postal_code") as string,
    province: formData.get("province") as string,
    country_code: formData.get("country_code") as string,
  } as HttpTypes.StoreUpdateCustomerAddress

  const { phone, error: phoneError } = normalizePhone(formData.get("phone"))
  if (phoneError) return { success: false, error: phoneError }
  if (phone) {
    address.phone = phone
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.customer
    .updateAddress(addressId, address, {}, headers)
    .then(async () => {
      const customerCacheTag = await getCacheTag("customers")
      revalidateTag(customerCacheTag)
      return { success: true, error: null }
    })
    .catch((err) => {
      return {
        success: false,
        error: actionMessage(
          err,
          "We couldn't update that address. Try again."
        ),
      }
    })
}

export type CloseAccountState = { error: string | null }

/** Closes the signed-in customer's account after a password check, then signs them out. */
export async function closeAccount(
  _state: CloseAccountState,
  formData: FormData
): Promise<CloseAccountState> {
  const password = String(formData.get("password") ?? "")
  const countryCode = String(formData.get("country_code") ?? "us")
  if (!password) return { error: "Enter your password to confirm." }
  try {
    await sdk.client.fetch("/store/customers/me/close", {
      method: "POST",
      body: { password },
      headers: { ...(await getAuthHeaders()) },
      cache: "no-store",
    })
  } catch (error) {
    const message = (error as { message?: unknown })?.message
    return {
      error:
        typeof message === "string" && message
          ? message
          : "We couldn't close your account. Try again.",
    }
  }
  // The sign-in behind this session no longer exists, so only the local cookies need clearing.
  await removeAuthToken()
  await removeCartId()
  revalidateTag(await getCacheTag("customers"))
  revalidateTag(await getCacheTag("carts"))
  redirect(`/${countryCode}/account-closed`)
}
