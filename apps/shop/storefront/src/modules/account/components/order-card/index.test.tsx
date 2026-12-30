import { HttpTypes } from "@medusajs/types"
import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import OrderCard from "."

vi.mock("@modules/order/components/reorder-button", () => ({
  default: () => null,
}))
vi.mock("next/navigation", () => ({
  useParams: () => ({ countryCode: "us" }),
}))

const orderOf = (products: number) =>
  ({
    id: "order_1",
    display_id: 1,
    created_at: "2026-12-01T00:00:00Z",
    total: 100,
    currency_code: "usd",
    items: Array.from({ length: products }, (_, i) => ({
      id: `line_${i}`,
      title: `Product ${i}`,
      quantity: 500,
    })),
  } as unknown as HttpTypes.StoreOrder)

describe("OrderCard", () => {
  it("shows all four products of a four-product order", () => {
    render(<OrderCard order={orderOf(4)} />)
    expect(screen.getAllByTestId("order-item")).toHaveLength(4)
    expect(screen.queryByText("more")).not.toBeInTheDocument()
  })

  it("counts the products left out, not their printed pieces", () => {
    render(<OrderCard order={orderOf(6)} />)
    expect(screen.getAllByTestId("order-item")).toHaveLength(3)
    expect(screen.getByText("+ 3")).toBeInTheDocument()
  })
})
