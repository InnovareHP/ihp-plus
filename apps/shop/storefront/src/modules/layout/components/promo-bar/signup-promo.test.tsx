import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import SignupPromo from "./signup-promo"

vi.mock("next/navigation", () => ({ useParams: () => ({ countryCode: "us" }) }))

describe("SignupPromo", () => {
  it("carries the sign-up offer from the design", () => {
    render(<SignupPromo />)
    expect(
      screen.getByText(/get 5% off on your first order when you/i)
    ).toBeInTheDocument()
  })

  it("links the call to action to the sign-up page", () => {
    render(<SignupPromo />)
    expect(screen.getByRole("link", { name: "sign up!" })).toHaveAttribute(
      "href",
      "/us/account"
    )
  })
})
