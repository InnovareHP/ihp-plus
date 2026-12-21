import type { HttpTypes } from "@medusajs/types"
import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import ProductPreview from "."

vi.mock("@modules/common/components/localized-client-link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string
    children: React.ReactNode
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

const region = { currency_code: "usd" } as HttpTypes.StoreRegion

const product = (metadata: Record<string, unknown> | null) =>
  ({
    id: "prod_1",
    title: "Business Card",
    handle: "business-card",
    thumbnail: null,
    metadata,
    variants: [],
  } as unknown as HttpTypes.StoreProduct)

describe("ProductPreview", () => {
  it("quotes the smallest pack the shopper can order", () => {
    render(
      <ProductPreview
        region={region}
        product={product({
          ihp_pricing: {
            tiers: [{ min: 200, max: 499, unitPrice: 0.06, unitPricePhp: 3 }],
          },
        })}
      />
    )

    expect(screen.getByRole("link").getAttribute("href")).toBe(
      "/products/business-card"
    )
    expect(screen.getByText("$12")).toBeTruthy()
    expect(screen.getByText("$0.06 each / 200 units")).toBeTruthy()
  })

  it("shows the name without a price when the product has none", () => {
    render(<ProductPreview region={region} product={product(null)} />)

    expect(screen.getByText("Business Card")).toBeTruthy()
    expect(screen.queryByTestId("price")).toBeNull()
    expect(screen.queryByText(/each/)).toBeNull()
  })
})
