import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import Payment from "."

const router = vi.hoisted(() => ({ push: vi.fn() }))
const initiatePaymentSession = vi.hoisted(() => vi.fn())

vi.mock("next/navigation", () => ({
  useRouter: () => router,
  usePathname: () => "/us/checkout",
  useSearchParams: () => new URLSearchParams({ step: "payment" }),
}))
vi.mock("@lib/data/cart", () => ({ initiatePaymentSession }))
// The card form needs Stripe's script; these tests cover the invoice path and the empty state.
vi.mock("../payment-wrapper", () => ({ stripeKey: undefined }))
vi.mock("../payment-wrapper/stripe-wrapper", async () => {
  const { createContext } = await import("react")
  return { StripeContext: createContext(false) }
})

const cart = {
  id: "cart_1",
  total: 120,
  shipping_methods: [{ id: "sm_1" }],
  payment_collection: null,
}
const invoice = [{ id: "pp_system_default" }]

beforeEach(() => vi.clearAllMocks())

describe("Payment step", () => {
  it("says card payments are not set up when the region offers no method", () => {
    const { container } = render(
      <Payment cart={cart} availablePaymentMethods={[]} />
    )
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Card payments are not set up yet. Please contact us to complete your order."
    )
    // A bare `length &&` once printed a stray 0 here.
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
    const texts: string[] = []
    while (walker.nextNode()) texts.push(walker.currentNode.nodeValue ?? "")
    expect(texts).not.toContain("0")
  })

  it("starts the invoice payment and moves on to review", async () => {
    initiatePaymentSession.mockResolvedValue({ error: null })
    render(<Payment cart={cart} availablePaymentMethods={invoice} />)
    await userEvent.click(screen.getByRole("radio", { name: /Pay by invoice/ }))
    await userEvent.click(
      screen.getByRole("button", { name: "Continue to review" })
    )
    expect(initiatePaymentSession).toHaveBeenCalledWith(cart, {
      provider_id: "pp_system_default",
    })
    expect(router.push).toHaveBeenCalledWith("/us/checkout?step=review", {
      scroll: false,
    })
  })

  it("stays on payment and shows the reason when the shop refuses", async () => {
    initiatePaymentSession.mockResolvedValue({
      error: "Invoice payment is for business accounts.",
    })
    render(<Payment cart={cart} availablePaymentMethods={invoice} />)
    await userEvent.click(screen.getByRole("radio", { name: /Pay by invoice/ }))
    await userEvent.click(
      screen.getByRole("button", { name: "Continue to review" })
    )
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invoice payment is for business accounts."
    )
    expect(router.push).not.toHaveBeenCalled()
  })

  it("waits for a method before the shopper can continue", () => {
    render(<Payment cart={cart} availablePaymentMethods={invoice} />)
    expect(
      screen.getByRole("button", { name: "Continue to review" })
    ).toBeDisabled()
  })
})
