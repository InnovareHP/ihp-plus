import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import StarRating from "."

describe("StarRating", () => {
  it("reads the average and count aloud as one phrase", () => {
    const { rerender } = render(
      <StarRating rating={{ average: 4.3, count: 12 }} />
    )
    expect(
      screen.getByRole("img", { name: "Rated 4.3 out of 5 from 12 reviews" })
    ).toHaveTextContent("★4.3(12)")
    rerender(<StarRating rating={{ average: 5, count: 1 }} />)
    expect(
      screen.getByRole("img", { name: "Rated 5.0 out of 5 from 1 review" })
    ).toBeInTheDocument()
  })
})
