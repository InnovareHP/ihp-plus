import { HttpTypes } from "@medusajs/types"
import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import PreviewItem from "."

vi.mock("next/navigation", () => ({
  useParams: () => ({ countryCode: "us" }),
}))

const lineOf = (fields: object) =>
  ({
    id: "line_1",
    product_title: "Trifold Brochure",
    product_handle: "ihp-trifold-brochure",
    quantity: 1500,
    total: 825,
    original_total: 825,
    variant: { title: "Matte" },
    ...fields,
  } as unknown as HttpTypes.StoreCartLineItem)

describe("PreviewItem", () => {
  it("shows the quantity, unit price, total and design file", () => {
    render(
      <ul>
        <PreviewItem
          currencyCode="usd"
          item={lineOf({
            metadata: {
              design: {
                kind: "upload",
                files: [{ name: "PLATE_1.png", url: "https://x.co/a" }],
              },
            },
          })}
        />
      </ul>
    )
    expect(screen.getByRole("listitem")).toHaveTextContent("1,500 ×$0.55")
    expect(screen.getByTestId("product-price")).toHaveTextContent("$825.00")
    expect(screen.getByText("Variant: Matte")).toBeInTheDocument()
    expect(screen.getByText("Design: PLATE_1.png")).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Trifold Brochure" })
    ).toHaveAttribute("href", "/us/products/ihp-trifold-brochure")
  })

  it("leaves options off the design-service fee", () => {
    render(
      <ul>
        <PreviewItem
          currencyCode="usd"
          item={lineOf({ metadata: { design_fee_for: "r1" } })}
        />
      </ul>
    )
    expect(screen.queryByText(/Variant/)).not.toBeInTheDocument()
  })
})
