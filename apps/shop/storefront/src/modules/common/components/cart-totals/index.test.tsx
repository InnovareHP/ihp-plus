import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import CartTotals from "."

const base = {
  currency_code: "usd",
  item_subtotal: 1050,
  shipping_subtotal: 0,
  tax_total: 0,
}

describe("CartTotals", () => {
  it("lists a refund so the rows add up to the total", () => {
    render(
      <CartTotals totals={{ ...base, total: 1045, credit_line_total: 5 }} />
    )
    expect(screen.getByText("Refunds and credits")).toBeInTheDocument()
    expect(screen.getByTestId("cart-credits")).toHaveTextContent("$5.00")
    expect(screen.getByTestId("cart-total")).toHaveTextContent("$1,045.00")
  })

  it("does not show an unchosen delivery as free", () => {
    render(
      <CartTotals
        totals={{ ...base, total: 1050 }}
        shippingPending="Calculated at checkout"
      />
    )
    expect(screen.getByTestId("cart-shipping")).toHaveTextContent(
      "Calculated at checkout"
    )
    expect(screen.getByText("Total before shipping")).toBeInTheDocument()
  })

  it("shows a chosen free delivery as $0.00", () => {
    render(<CartTotals totals={{ ...base, total: 1050 }} />)
    expect(screen.getByTestId("cart-shipping")).toHaveTextContent("$0.00")
    expect(screen.getByText("Total")).toBeInTheDocument()
  })

  it("leaves the refund row out when nothing was refunded", () => {
    render(<CartTotals totals={{ ...base, total: 1050 }} />)
    expect(screen.queryByText("Refunds and credits")).not.toBeInTheDocument()
  })
})
