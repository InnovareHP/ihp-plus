import { HttpTypes } from "@medusajs/types"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import ProductActions from "."

const nav = vi.hoisted(() => ({ replace: vi.fn(), search: "" }))
const addToCart = vi.hoisted(() => vi.fn())
vi.mock("@lib/data/cart", () => ({ addToCart }))
vi.mock("@lib/data/analytics", () => ({ trackShop: vi.fn() }))
vi.mock("@lib/hooks/use-in-view", () => ({ useIntersection: () => true }))
vi.mock("next/navigation", () => ({
  useParams: () => ({ countryCode: "us" }),
  usePathname: () => "/us/products/card",
  useRouter: () => ({ replace: nav.replace, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(nav.search),
}))

const variant = (id: string, value: string) => ({
  id,
  manage_inventory: false,
  options: [{ option_id: "opt_1", value }],
})
const product = {
  id: "prod_1",
  title: "Business Card",
  options: [
    {
      id: "opt_1",
      title: "Finish",
      values: [{ value: "Matte" }, { value: "Gloss" }],
    },
  ],
  variants: [variant("v_matte", "Matte"), variant("v_gloss", "Gloss")],
  metadata: {
    ihp_pricing: { tiers: [{ min: 500, max: 9999, unitPrice: 0.25 }] },
  },
} as unknown as HttpTypes.StoreProduct
const region = { currency_code: "usd" } as HttpTypes.StoreRegion

const link = () => screen.getByRole("textbox", { name: /paste a link/i })

describe("ProductActions", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.sessionStorage.clear()
    nav.search = ""
  })

  it("keeps the options and design after a refresh", async () => {
    const first = render(<ProductActions product={product} region={region} />)
    await userEvent.click(screen.getByRole("button", { name: "Gloss" }))
    await userEvent.type(link(), "https://x.co/art")
    first.unmount()

    render(<ProductActions product={product} region={region} />)
    expect(link()).toHaveValue("https://x.co/art")
    expect(
      screen.getAllByRole("button", { name: /add to cart/i })[0]
    ).toBeEnabled()
  })

  it("opens a shared link on its variant without erasing it", async () => {
    nav.search = "v_id=v_gloss"
    render(<ProductActions product={product} region={region} />)
    await waitFor(() =>
      expect(
        screen.getAllByRole("button", { name: /add your design/i })[0]
      ).toBeInTheDocument()
    )
    expect(nav.replace).not.toHaveBeenCalled()
  })

  it("names up to two missing options and shortens a longer list", () => {
    const withOptions = (...titles: string[]) => ({
      ...product,
      options: titles.map((title) => ({ id: title, title, values: [] })),
    })
    const { unmount } = render(
      <ProductActions
        product={withOptions("Finish", "Paper") as never}
        region={region}
      />
    )
    expect(
      screen.getAllByRole("button", { name: "Choose finish and paper" })[0]
    ).toBeDisabled()
    unmount()

    render(
      <ProductActions
        product={withOptions("Orientation", "Finish", "Paper") as never}
        region={region}
      />
    )
    expect(
      screen.getAllByRole("button", { name: "Choose your options" })[0]
    ).toBeDisabled()
  })
})
