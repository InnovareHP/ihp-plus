import { HttpTypes } from "@medusajs/types"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import OrderSummary from "."

const order = {
  currency_code: "usd",
  subtotal: 125,
  shipping_total: 0,
  tax_total: 0,
  discount_total: 0,
  gift_card_total: 0,
  total: 125,
} as unknown as HttpTypes.StoreOrder

const row = (label: string) => screen.getByText(label).parentElement

describe("OrderSummary", () => {
  it("says free shipping and zero tax instead of leaving them blank", () => {
    render(<OrderSummary order={order} />)
    expect(row("Shipping")).toHaveTextContent("Free")
    expect(row("Taxes")).toHaveTextContent("$0.00")
  })

  it("shows what was charged for shipping", () => {
    render(<OrderSummary order={{ ...order, shipping_total: 35 }} />)
    expect(row("Shipping")).toHaveTextContent("$35.00")
  })
})
