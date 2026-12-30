import { HttpTypes } from "@medusajs/types"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import ItemsTemplate from "./items"

const { updateLineItem, deleteLineItem } = vi.hoisted(() => ({
  updateLineItem: vi.fn(),
  deleteLineItem: vi.fn(),
}))
vi.mock("@lib/data/cart", () => ({ updateLineItem, deleteLineItem }))
vi.mock("next/navigation", () => ({
  useParams: () => ({ countryCode: "us" }),
}))

const cart = {
  currency_code: "usd",
  items: [
    {
      id: "fee",
      product_title: "Design service",
      quantity: 1,
      total: 50,
      original_total: 50,
      created_at: "2026-01-01",
      metadata: { design_fee_for: "r1" },
    },
    {
      id: "line_1",
      product_title: "Trifold Brochure",
      product_handle: "ihp-trifold-brochure",
      quantity: 1500,
      total: 825,
      original_total: 825,
      created_at: "2026-01-02",
      variant: { title: "Matte" },
    },
  ],
} as unknown as HttpTypes.StoreCart

describe("ItemsTemplate", () => {
  beforeEach(() => vi.clearAllMocks())

  it("lists each item newest first with its unit price and total", () => {
    render(<ItemsTemplate cart={cart} />)
    const [brochure, fee] = screen.getAllByRole("listitem")
    expect(brochure).toHaveTextContent("Trifold Brochure")
    expect(brochure).toHaveTextContent("$0.55each")
    expect(within(brochure!).getByTestId("product-price")).toHaveTextContent(
      "$825.00"
    )
    expect(fee).toHaveTextContent("Quantity 1")
    expect(within(fee!).queryByRole("textbox")).not.toBeInTheDocument()
  })

  it("saves a new quantity", async () => {
    updateLineItem.mockResolvedValue(undefined)
    render(<ItemsTemplate cart={cart} />)
    const input = screen.getByRole("textbox", {
      name: "Quantity for Trifold Brochure",
    })
    await userEvent.clear(input)
    await userEvent.type(input, "2000{Enter}")
    expect(updateLineItem).toHaveBeenCalledWith({
      lineId: "line_1",
      quantity: 2000,
    })
  })

  it("says so when the quantity can't be saved", async () => {
    updateLineItem.mockRejectedValue(new Error("down"))
    render(<ItemsTemplate cart={cart} />)
    const input = screen.getByRole("textbox")
    await userEvent.clear(input)
    await userEvent.type(input, "2000{Enter}")
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't update the quantity. Try again."
    )
    expect(input).toHaveValue("1500")
  })
})
