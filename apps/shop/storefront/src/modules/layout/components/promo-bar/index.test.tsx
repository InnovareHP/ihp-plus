import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import PromoBar from "."

const shipping = {
  standard: { free_over: 150 },
  rush: { days_min: 2, days_max: 3 },
}

describe("PromoBar", () => {
  it("states the US free-shipping threshold and rush window", () => {
    render(<PromoBar currencyCode="usd" shipping={shipping} />)
    expect(
      screen.getByText(/First kg ships free on US standard orders of/)
    ).toHaveTextContent("$150 or more · Rush delivery in 2–3 business days")
  })

  it("stays hidden outside the US store, where those options don't exist", () => {
    const { container } = render(
      <PromoBar currencyCode="eur" shipping={shipping} />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it("stays hidden when the shop settings can't be reached", () => {
    const { container } = render(
      <PromoBar currencyCode="usd" shipping={null} />
    )
    expect(container).toBeEmptyDOMElement()
  })
})
