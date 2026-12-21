import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import OrderSummary, { type OrderSummaryProps } from "./order-summary"

const base: OrderSummaryProps = {
  title: "Business cards",
  quantity: 500,
  choices: ["Uncoated", "Rounded"],
  total: 26.99,
  designFee: null,
  currencyCode: "usd",
  actionLabel: "Add to cart",
  blocked: false,
  isAdding: false,
  onAdd: () => {},
  onCheckout: () => {},
}

describe("OrderSummary", () => {
  it("adds the one-time design fee to the total when a design is requested", () => {
    render(<OrderSummary {...base} designFee={50} />)
    expect(screen.getByText("Design service (one-time)")).toBeInTheDocument()
    expect(screen.getByText("$76.99")).toBeInTheDocument()
  })

  it("leaves the fee out for an uploaded design", () => {
    render(<OrderSummary {...base} />)
    expect(
      screen.queryByText("Design service (one-time)")
    ).not.toBeInTheDocument()
    expect(screen.getAllByText("$26.99")).toHaveLength(2)
  })

  it("runs add to cart and checkout from their own buttons", async () => {
    const onAdd = vi.fn()
    const onCheckout = vi.fn()
    render(<OrderSummary {...base} onAdd={onAdd} onCheckout={onCheckout} />)
    await userEvent.click(screen.getByRole("button", { name: "Add to cart" }))
    await userEvent.click(screen.getByRole("button", { name: "Checkout now" }))
    expect(onAdd).toHaveBeenCalledOnce()
    expect(onCheckout).toHaveBeenCalledOnce()
  })

  it("keeps both buttons disabled and says what is missing while blocked", () => {
    render(<OrderSummary {...base} blocked actionLabel="Choose finish" />)
    expect(screen.getByRole("button", { name: "Choose finish" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Checkout now" })).toBeDisabled()
  })
})
