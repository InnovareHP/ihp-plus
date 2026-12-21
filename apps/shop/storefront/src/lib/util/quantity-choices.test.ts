import { describe, expect, it } from "vitest"
import { getQuantityChoices } from "./quantity-choices"

describe("getQuantityChoices", () => {
  it("starts at the product's minimum and stops at its maximum", () => {
    expect(getQuantityChoices({ min: 500, max: 2000 })).toEqual([
      500, 750, 1000, 1500, 2000,
    ])
  })

  it("offers an odd minimum and every price band start", () => {
    expect(
      getQuantityChoices({ min: 150, max: 400, bandStarts: [150, 350] })
    ).toEqual([150, 200, 250, 300, 350])
  })

  it("keeps the current amount listed even when it is not a usual run", () => {
    expect(getQuantityChoices({ min: 100, max: 300, current: 120 })).toContain(
      120
    )
  })

  it("never lists more than the product allows", () => {
    expect(getQuantityChoices({ min: 100, max: 100 })).toEqual([100])
  })
})
