import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import CartLabel from "."

describe("CartLabel", () => {
  it("reads the count once, in words, and hides the badge digit", () => {
    render(
      <a href="/cart">
        <CartLabel count={4} />
      </a>
    )
    expect(screen.getByRole("link")).toHaveAccessibleName("Cart, 4 items")
  })

  it("uses the singular for one item", () => {
    render(<CartLabel count={1} />)
    expect(screen.getByText(", 1 item")).toBeInTheDocument()
  })
})
