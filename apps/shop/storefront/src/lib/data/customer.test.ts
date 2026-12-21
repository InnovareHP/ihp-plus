import { beforeEach, describe, expect, it, vi } from "vitest"
import { login, retrieveCustomer, signout, transferCart } from "./customer"

const sdk = vi.hoisted(() => ({
  auth: { login: vi.fn(), logout: vi.fn() },
  client: { fetch: vi.fn() },
  store: { cart: { transferCart: vi.fn() } },
}))
const cookies = vi.hoisted(() => ({
  getAuthHeaders: vi.fn(async () => ({ authorization: "Bearer expired" })),
  getCacheOptions: vi.fn(async () => ({})),
  getCacheTag: vi.fn(async (tag: string) => tag),
  getCartId: vi.fn(async (): Promise<string | undefined> => "cart_1"),
  removeAuthToken: vi.fn(),
  removeCartId: vi.fn(),
  setAuthToken: vi.fn(),
}))
const revalidateTag = vi.hoisted(() => vi.fn())

vi.mock("@lib/config", () => ({ sdk }))
vi.mock("./cookies", () => cookies)
vi.mock("next/cache", () => ({ revalidateTag }))
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`)
  },
}))

const refused = (status: number) =>
  Object.assign(new Error("Unauthorized"), { status })

beforeEach(() => vi.clearAllMocks())

describe("transferCart", () => {
  it("moves the cart onto the signed-in account", async () => {
    sdk.store.cart.transferCart.mockResolvedValue({})
    await transferCart()
    expect(sdk.store.cart.transferCart).toHaveBeenCalledWith(
      "cart_1",
      {},
      { authorization: "Bearer expired" }
    )
    expect(revalidateTag).toHaveBeenCalledWith("carts")
    expect(cookies.removeAuthToken).not.toHaveBeenCalled()
  })

  it("signs the shopper out when the shop no longer accepts their token", async () => {
    sdk.store.cart.transferCart.mockRejectedValue(refused(401))
    await expect(transferCart()).resolves.toBeUndefined()
    expect(cookies.removeAuthToken).toHaveBeenCalled()
    expect(revalidateTag).toHaveBeenCalledWith("customers")
  })

  it("still reports any other failure", async () => {
    sdk.store.cart.transferCart.mockRejectedValue(refused(500))
    await expect(transferCart()).rejects.toThrow()
    expect(cookies.removeAuthToken).not.toHaveBeenCalled()
  })

  it("does nothing without a cart", async () => {
    cookies.getCartId.mockResolvedValueOnce(undefined)
    await transferCart()
    expect(sdk.store.cart.transferCart).not.toHaveBeenCalled()
  })
})

describe("signout", () => {
  it("clears the session even when the shop refuses the expired token", async () => {
    sdk.auth.logout.mockRejectedValue(refused(401))
    await expect(signout("us")).rejects.toThrow("NEXT_REDIRECT /us/account")
    expect(cookies.removeAuthToken).toHaveBeenCalled()
    expect(cookies.removeCartId).toHaveBeenCalled()
  })
})

describe("retrieveCustomer", () => {
  it("asks the shop every time, so an expired sign-in reads as signed out", async () => {
    sdk.client.fetch.mockRejectedValue(refused(401))
    await expect(retrieveCustomer()).resolves.toBeNull()
    expect(sdk.client.fetch).toHaveBeenCalledWith(
      "/store/customers/me",
      expect.objectContaining({ cache: "no-store" })
    )
  })

  it("returns the signed-in customer", async () => {
    sdk.client.fetch.mockResolvedValue({ customer: { id: "cus_1" } })
    await expect(retrieveCustomer()).resolves.toEqual({ id: "cus_1" })
  })
})

describe("login", () => {
  const form = () => {
    const data = new FormData()
    data.set("email", "shopper@example.com")
    data.set("password", "wrong")
    return data
  }

  it("shows the shop's reason without a technical prefix", async () => {
    sdk.auth.login.mockRejectedValue(new Error("Invalid email or password"))
    await expect(login(null, form())).resolves.toBe("Invalid email or password")
    expect(cookies.setAuthToken).not.toHaveBeenCalled()
  })

  it("falls back to a plain message when the shop gives no reason", async () => {
    sdk.auth.login.mockRejectedValue({})
    await expect(login(null, form())).resolves.toBe(
      "We couldn't sign you in. Try again."
    )
  })
})
