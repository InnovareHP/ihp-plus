import { HttpTypes } from "@medusajs/types"
import { act, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { StripeContext } from "../payment-wrapper/stripe-wrapper"
import WalletPay from "."

const h = vi.hoisted(() => ({
  placeOrder: vi.fn(),
  trackShop: vi.fn(),
  stripe: { paymentRequest: vi.fn(), confirmCardPayment: vi.fn() },
}))
vi.mock("@lib/data/cart", () => ({ placeOrder: h.placeOrder }))
vi.mock("@lib/data/analytics", () => ({ trackShop: h.trackShop }))
vi.mock("next/navigation", () => ({
  useParams: () => ({ countryCode: "us" }),
}))
vi.mock("@stripe/react-stripe-js", () => ({
  useStripe: () => h.stripe,
  Elements: () => null,
  PaymentRequestButtonElement: () => <button>Wallet</button>,
}))

const cart = {
  id: "cart_1",
  email: "a@b.co",
  currency_code: "usd",
  total: 125.5,
  shipping_address: {},
  billing_address: {},
  shipping_methods: [{}],
  payment_collection: {
    payment_sessions: [
      { status: "pending", data: { client_secret: "secret_1" } },
    ],
  },
} as unknown as HttpTypes.StoreCart

let pay: (event: object) => Promise<void>

const show = (available: object | null) => {
  h.stripe.paymentRequest.mockReturnValue({
    canMakePayment: async () => available,
    on: (_name: string, handler: typeof pay) => (pay = handler),
  })
  render(
    <StripeContext.Provider value={true}>
      <WalletPay cart={cart} />
    </StripeContext.Provider>
  )
}
const approve = async () => {
  const complete = vi.fn()
  await screen.findByRole("button", { name: "Wallet" })
  await act(() => pay({ paymentMethod: { id: "pm_1" }, complete }))
  return complete
}

describe("WalletPay", () => {
  beforeEach(() => {
    vi.resetAllMocks()
    h.trackShop.mockResolvedValue(undefined)
    h.placeOrder.mockResolvedValue({ error: null })
  })

  it("shows nothing on a device without a wallet", async () => {
    show(null)
    await waitFor(() => expect(h.stripe.paymentRequest).toHaveBeenCalled())
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("charges the cart total in cents and places the order once", async () => {
    h.stripe.confirmCardPayment.mockResolvedValue({
      paymentIntent: { status: "requires_capture" },
    })
    show({ applePay: true })
    const complete = await approve()
    expect(h.stripe.paymentRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        currency: "usd",
        total: { label: "IHP+ Print Shop", amount: 12550 },
      })
    )
    expect(complete).toHaveBeenCalledWith("success")
    expect(h.placeOrder).toHaveBeenCalledTimes(1)
  })

  it("asks the bank first when the card needs it", async () => {
    h.stripe.confirmCardPayment
      .mockResolvedValueOnce({ paymentIntent: { status: "requires_action" } })
      .mockResolvedValueOnce({ paymentIntent: { status: "succeeded" } })
    show({ googlePay: true })
    await approve()
    expect(h.stripe.confirmCardPayment).toHaveBeenCalledTimes(2)
    expect(h.placeOrder).toHaveBeenCalledTimes(1)
  })

  it("places no order when the card is declined, and says why", async () => {
    h.stripe.confirmCardPayment.mockResolvedValue({
      error: { message: "Your card was declined.", code: "card_declined" },
    })
    show({ applePay: true })
    const complete = await approve()
    expect(complete).toHaveBeenCalledWith("fail")
    expect(h.placeOrder).not.toHaveBeenCalled()
    expect(screen.getByText("Your card was declined.")).toBeVisible()
    expect(h.trackShop).toHaveBeenCalledWith("shop.payment.failed", {
      reason: "card_declined",
      wallet: true,
    })
  })
})
