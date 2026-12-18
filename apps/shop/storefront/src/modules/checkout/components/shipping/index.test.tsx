import type { HttpTypes } from "@medusajs/types"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import Shipping from "."

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }))
const step = vi.hoisted(() => ({ current: "delivery" }))
const setShippingMethod = vi.hoisted(() => vi.fn())

vi.mock("next/navigation", () => ({
  useRouter: () => router,
  usePathname: () => "/us/checkout",
  useSearchParams: () => new URLSearchParams({ step: step.current }),
}))
vi.mock("@lib/data/cart", () => ({ setShippingMethod }))
vi.mock("@lib/data/fulfillment", () => ({
  calculatePriceForShippingOption: vi.fn(),
}))

type Option = HttpTypes.StoreCartShippingOptionWithServiceZone

const option = (id: string, name: string, amount: number, code: string) =>
  ({
    id,
    name,
    amount,
    price_type: "flat",
    type: { code },
    data: {},
    service_zone: { fulfillment_set: { type: "shipping" } },
  } as unknown as Option)

const options = [
  option("so_standard", "Standard shipping", 0, "standard"),
  option("so_rush", "Rush shipping", 25, "rush"),
]

const cart = (methods: Partial<HttpTypes.StoreCartShippingMethod>[] = []) =>
  ({
    id: "cart_1",
    currency_code: "usd",
    shipping_methods: methods,
    shipping_address: { address_1: "1 Main St" },
    billing_address: { address_1: "1 Main St" },
    email: "buyer@example.com",
  } as unknown as HttpTypes.StoreCart)

beforeEach(() => {
  vi.clearAllMocks()
  step.current = "delivery"
})

describe("Shipping step", () => {
  it("shows a $0 rate as Free and the delivery days for each speed", () => {
    render(<Shipping cart={cart()} availableShippingMethods={options} />)
    const standard = screen.getByRole("radio", { name: /Standard shipping/ })
    expect(standard).toHaveTextContent("Free")
    expect(standard).toHaveTextContent("5–7 business days after you approve")
    expect(
      screen.getByRole("radio", { name: /Rush shipping/ })
    ).toHaveTextContent("$25.00")
  })

  it("saves the picked option and refreshes the order summary", async () => {
    setShippingMethod.mockResolvedValue({ error: null })
    render(<Shipping cart={cart()} availableShippingMethods={options} />)
    await userEvent.click(screen.getByRole("radio", { name: /Rush shipping/ }))
    expect(setShippingMethod).toHaveBeenCalledWith({
      cartId: "cart_1",
      shippingMethodId: "so_rush",
    })
    expect(router.refresh).toHaveBeenCalled()
    expect(screen.getByRole("radio", { name: /Rush shipping/ })).toBeChecked()
  })

  it("puts the old choice back and says why when the shop refuses", async () => {
    setShippingMethod.mockResolvedValue({
      error: "Shipping option is not available",
    })
    render(
      <Shipping
        cart={cart([{ shipping_option_id: "so_standard" }])}
        availableShippingMethods={options}
      />
    )
    await userEvent.click(screen.getByRole("radio", { name: /Rush shipping/ }))
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Shipping option is not available"
    )
    expect(
      screen.getByRole("radio", { name: /Standard shipping/ })
    ).toBeChecked()
    expect(router.refresh).not.toHaveBeenCalled()
  })

  it("keeps the shopper on this step until an option is saved", () => {
    render(<Shipping cart={cart()} availableShippingMethods={options} />)
    expect(
      screen.getByRole("button", { name: "Continue to payment" })
    ).toBeDisabled()
  })

  it("moves on to payment once an option is saved", async () => {
    render(
      <Shipping
        cart={cart([{ shipping_option_id: "so_standard" }])}
        availableShippingMethods={options}
      />
    )
    await userEvent.click(
      screen.getByRole("button", { name: "Continue to payment" })
    )
    expect(router.push).toHaveBeenCalledWith("/us/checkout?step=payment", {
      scroll: false,
    })
  })

  it("sums up a free method as Free once the step is closed", () => {
    step.current = "payment"
    render(
      <Shipping
        cart={cart([
          {
            shipping_option_id: "so_standard",
            name: "Standard shipping",
            amount: 0,
          },
        ])}
        availableShippingMethods={options}
      />
    )
    expect(screen.getByText(/Standard shipping\s+Free/)).toBeInTheDocument()
  })
})
