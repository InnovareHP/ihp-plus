import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  changeDesign,
  deleteLineItem,
  placeOrder,
  setAddresses,
  setShippingMethod,
} from "./cart"

const sdk = vi.hoisted(() => ({
  client: { fetch: vi.fn() },
  store: {
    cart: {
      deleteLineItem: vi.fn(),
      createLineItem: vi.fn(),
      updateLineItem: vi.fn(),
      update: vi.fn(),
      complete: vi.fn(),
      addShippingMethod: vi.fn(),
    },
  },
}))
const redirect = vi.hoisted(() =>
  vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`)
  })
)
const removeCartId = vi.hoisted(() => vi.fn())
const trackShop = vi.hoisted(() => vi.fn())

vi.mock("@lib/config", () => ({ sdk }))
vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }))
vi.mock("next/navigation", () => ({ redirect }))
vi.mock("./cookies", () => ({
  getAuthHeaders: async () => ({}),
  getCacheOptions: async () => ({}),
  getCacheTag: async (tag: string) => tag,
  getCartId: async () => "cart_1",
  removeCartId,
  setCartId: vi.fn(),
}))
vi.mock("./regions", () => ({ getRegion: vi.fn() }))
vi.mock("@lib/data/locale-actions", () => ({ getLocale: vi.fn() }))
vi.mock("./analytics", () => ({ trackShop }))

const cartWith = (
  items: { id: string; metadata?: Record<string, unknown> }[]
) => sdk.client.fetch.mockResolvedValue({ cart: { id: "cart_1", items } })

beforeEach(() => vi.clearAllMocks())

describe("deleteLineItem", () => {
  it("removes a design request and its fee together", async () => {
    cartWith([
      {
        id: "line_flyer",
        metadata: { design: { kind: "request", ref: "r1" } },
      },
      { id: "line_fee", metadata: { design_fee_for: "r1" } },
      { id: "line_other" },
    ])
    await deleteLineItem("line_fee")
    const deleted = sdk.store.cart.deleteLineItem.mock.calls.map(
      (call) => call[1]
    )
    expect(deleted).toEqual(["line_flyer", "line_fee"])
  })

  it("sends the deletes one at a time, because the shop locks the cart per change", async () => {
    cartWith([
      { id: "line_flyer", metadata: { design: { ref: "r1" } } },
      { id: "line_fee", metadata: { design_fee_for: "r1" } },
    ])
    let open = 0
    let most = 0
    sdk.store.cart.deleteLineItem.mockImplementation(async () => {
      most = Math.max(most, ++open)
      await new Promise((resolve) => setTimeout(resolve, 5))
      open--
    })
    await deleteLineItem("line_flyer")
    expect(most).toBe(1)
  })

  it("removes only the line asked for when it has no design partner", async () => {
    cartWith([{ id: "line_a" }, { id: "line_b" }])
    await deleteLineItem("line_b")
    expect(sdk.store.cart.deleteLineItem).toHaveBeenCalledTimes(1)
    expect(sdk.store.cart.deleteLineItem).toHaveBeenCalledWith(
      "cart_1",
      "line_b",
      {},
      {}
    )
  })

  it("throws when the shop refuses, so the button can say so", async () => {
    cartWith([{ id: "line_a" }])
    sdk.store.cart.deleteLineItem.mockRejectedValue({ message: "locked" })
    await expect(deleteLineItem("line_a")).rejects.toThrow()
  })
})

describe("setShippingMethod", () => {
  it("returns the shop's reason instead of throwing", async () => {
    sdk.store.cart.addShippingMethod.mockRejectedValue(
      new Error("Shipping option is not available")
    )
    await expect(
      setShippingMethod({ cartId: "cart_1", shippingMethodId: "so_1" })
    ).resolves.toEqual({ error: "Shipping option is not available" })
  })

  it("returns no error when the option is set", async () => {
    sdk.store.cart.addShippingMethod.mockResolvedValue({})
    await expect(
      setShippingMethod({ cartId: "cart_1", shippingMethodId: "so_1" })
    ).resolves.toEqual({ error: null })
  })
})

describe("placeOrder", () => {
  it("passes on a declined payment's message and keeps the cart", async () => {
    sdk.store.cart.complete.mockResolvedValue({
      type: "cart",
      error: { message: "Your card was declined." },
    })
    await expect(placeOrder()).resolves.toEqual({
      error: "Your card was declined.",
    })
    expect(removeCartId).not.toHaveBeenCalled()
  })

  it("explains a failed call in plain words", async () => {
    sdk.store.cart.complete.mockRejectedValue(new Error(""))
    const { error } = await placeOrder()
    expect(error).toMatch(/couldn't place your order/)
  })

  it("clears the cart and lands on the confirmation page", async () => {
    sdk.store.cart.complete.mockResolvedValue({
      type: "order",
      order: {
        id: "order_1",
        total: 50,
        currency_code: "usd",
        shipping_address: { country_code: "US" },
      },
    })
    await expect(placeOrder()).rejects.toThrow(
      "NEXT_REDIRECT /us/order/order_1/confirmed"
    )
    expect(removeCartId).toHaveBeenCalled()
    expect(trackShop).toHaveBeenCalledWith("shop.order.placed", {
      order_id: "order_1",
      value: 50,
      currency: "usd",
    })
  })

  it("falls back to the billing country, then us, when there is no shipping address", async () => {
    sdk.store.cart.complete.mockResolvedValue({
      type: "order",
      order: { id: "order_2", total: 0, currency_code: "usd" },
    })
    await expect(placeOrder()).rejects.toThrow(
      "NEXT_REDIRECT /us/order/order_2/confirmed"
    )
  })
})

describe("setAddresses", () => {
  const form = (fields: Record<string, string>) => {
    const data = new FormData()
    const all: Record<string, string> = {
      email: "buyer@example.com",
      same_as_billing: "on",
      "shipping_address.first_name": "Ana",
      "shipping_address.last_name": "Cruz",
      "shipping_address.address_1": "1 Main St",
      "shipping_address.city": "Grand Rapids",
      "shipping_address.postal_code": "49503",
      "shipping_address.province": "MI",
      "shipping_address.country_code": "us",
      "shipping_address.phone": "616 555 0123",
      ...fields,
    }
    for (const [key, value] of Object.entries(all)) data.set(key, value)
    return data
  }

  it("saves the address with the phone in the house format and moves to delivery", async () => {
    sdk.store.cart.update.mockResolvedValue({ cart: {} })
    await expect(
      setAddresses(null, form({ "shipping_address.address_1": " 1 Main St" }))
    ).rejects.toThrow("NEXT_REDIRECT /us/checkout?step=delivery")
    const body = sdk.store.cart.update.mock.calls[0]?.[1]
    expect(body.shipping_address.phone).toBe("(616) 555-0123")
    expect(body.shipping_address.address_1).toBe("1 Main St")
    expect(body.billing_address).toEqual(body.shipping_address)
  })

  it("keeps the suite for both the delivery and a separate billing address", async () => {
    sdk.store.cart.update.mockResolvedValue({ cart: {} })
    await expect(
      setAddresses(
        null,
        form({
          "shipping_address.address_2": "Suite 400",
          same_as_billing: "",
          "billing_address.address_2": "Floor 2",
        })
      )
    ).rejects.toThrow("NEXT_REDIRECT")
    const body = sdk.store.cart.update.mock.calls[0]?.[1]
    expect(body.shipping_address.address_2).toBe("Suite 400")
    expect(body.billing_address.address_2).toBe("Floor 2")
  })

  it("asks for a phone the carrier can call", async () => {
    await expect(
      setAddresses(null, form({ "shipping_address.phone": "" }))
    ).resolves.toBe(
      "Enter a phone number so the carrier can reach you about the delivery."
    )
    expect(sdk.store.cart.update).not.toHaveBeenCalled()
  })

  it("asks for the state on a US address, delivery or billing", async () => {
    const reason = "Enter the state so the address is complete."
    await expect(
      setAddresses(null, form({ "shipping_address.province": " " }))
    ).resolves.toBe(reason)
    await expect(
      setAddresses(
        null,
        form({ same_as_billing: "", "billing_address.country_code": "us" })
      )
    ).resolves.toBe(reason)
    expect(sdk.store.cart.update).not.toHaveBeenCalled()
  })

  it("explains a phone number that cannot be right", async () => {
    await expect(
      setAddresses(null, form({ "shipping_address.phone": "555" }))
    ).resolves.toMatch(/Enter a 10-digit US number/)
  })

  it("passes on the shop's reason when the address is refused", async () => {
    sdk.store.cart.update.mockRejectedValue(
      new Error("Country gb is not part of the region")
    )
    await expect(setAddresses(null, form({}))).resolves.toBe(
      "Country gb is not part of the region"
    )
  })
})

describe("changeDesign", () => {
  const upload = { kind: "upload" as const, files: [], link: "https://x.co/a" }
  const request = { kind: "request" as const, files: [], brief: "Navy, gold" }
  const lines = (design: object) => ({
    cart: {
      id: "cart_1",
      region_id: "reg_1",
      items: [
        {
          id: "line_1",
          variant_id: "v_1",
          quantity: 500,
          metadata: { note: "keep", design },
        },
        { id: "fee_1", quantity: 1, metadata: { design_fee_for: "r1" } },
      ],
    },
  })
  const change = (design: typeof upload | typeof request) =>
    changeDesign({ lineId: "line_1", design, countryCode: "us" })

  beforeEach(async () => {
    vi.resetAllMocks()
    const { getRegion } = await import("./regions")
    vi.mocked(getRegion).mockResolvedValue({ id: "reg_1" } as never)
    sdk.store.cart.createLineItem.mockResolvedValue({})
    sdk.store.cart.updateLineItem.mockResolvedValue({})
    sdk.store.cart.deleteLineItem.mockResolvedValue({})
  })

  it("edits a brief in place and keeps its link to the paid fee", async () => {
    sdk.client.fetch.mockResolvedValue(
      lines({ kind: "request", brief: "Old brief", ref: "r1" })
    )
    expect(await change(request)).toEqual({ error: null })
    expect(sdk.store.cart.updateLineItem).toHaveBeenCalledWith(
      "cart_1",
      "line_1",
      {
        quantity: 500,
        metadata: { note: "keep", design: { ...request, ref: "r1" } },
      },
      {},
      {}
    )
    expect(sdk.store.cart.deleteLineItem).not.toHaveBeenCalled()
  })

  it("drops the design fee when a request becomes an upload", async () => {
    sdk.client.fetch.mockResolvedValue(lines({ kind: "request", ref: "r1" }))
    expect(await change(upload)).toEqual({ error: null })
    expect(sdk.store.cart.createLineItem).toHaveBeenCalledWith(
      "cart_1",
      {
        variant_id: "v_1",
        quantity: 500,
        metadata: { note: "keep", design: upload },
      },
      {},
      {}
    )
    expect(
      sdk.store.cart.deleteLineItem.mock.calls.map((call) => call[1])
    ).toEqual(["line_1", "fee_1"])
  })

  it("keeps the old item when the new design is refused", async () => {
    sdk.client.fetch.mockResolvedValue(lines({ kind: "request", ref: "r1" }))
    sdk.store.cart.createLineItem.mockRejectedValue(new Error("no"))
    expect((await change(upload)).error).toBeTruthy()
    expect(sdk.store.cart.deleteLineItem).not.toHaveBeenCalled()
  })
})
