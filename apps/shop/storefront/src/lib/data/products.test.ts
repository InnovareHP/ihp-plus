import { beforeEach, describe, expect, it, vi } from "vitest"

const fetch = vi.hoisted(() => vi.fn())
vi.mock("@lib/config", () => ({ sdk: { client: { fetch } } }))
vi.mock("./cookies", () => ({
  getAuthHeaders: async () => ({}),
  getCacheOptions: async () => ({}),
}))
vi.mock("./regions", () => ({
  getRegion: async () => ({ id: "reg_us" }),
  retrieveRegion: async () => ({ id: "reg_us" }),
}))

import { listProducts } from "./products"

const reply = (...handles: string[]) =>
  fetch.mockResolvedValue({
    products: handles.map((handle) => ({ id: handle, handle })),
    count: handles.length,
  })

describe("listProducts", () => {
  beforeEach(() => fetch.mockReset())

  it("leaves hidden products out of the list and the count", async () => {
    reply("ihp-flyer", "ihp-leaflets", "ihp-calendar", "ihp-folder")
    const { response } = await listProducts({ countryCode: "us" })
    expect(response.products.map((p) => p.handle)).toEqual([
      "ihp-flyer",
      "ihp-folder",
    ])
    expect(response.count).toBe(2)
  })

  it("still fills the requested number of products", async () => {
    reply("ihp-leaflets", "ihp-calendar", "ihp-flyer", "ihp-folder")
    const { response } = await listProducts({
      countryCode: "us",
      queryParams: { limit: 2 },
    })
    expect(fetch.mock.calls[0]?.[1].query.limit).toBe(4)
    expect(response.products).toHaveLength(2)
  })

  it("finds nothing for a hidden product's own link", async () => {
    reply("ihp-calendar")
    const { response } = await listProducts({
      countryCode: "us",
      queryParams: { handle: "ihp-calendar" },
    })
    expect(response.products).toEqual([])
  })
})
