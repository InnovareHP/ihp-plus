import { describe, expect, it } from "vitest"
import { deliveryDays, speedOf } from "./delivery"

describe("deliveryDays", () => {
  it("uses the days staff saved", () => {
    expect(deliveryDays({ days_min: 3, days_max: 4 }, "standard")).toBe(
      "3–4 business days"
    )
  })

  it("falls back to the default for the speed", () => {
    expect(deliveryDays(null, "standard")).toBe("5–7 business days")
    expect(deliveryDays({}, "rush")).toBe("2–3 business days")
  })

  it("says one day when the range collapses", () => {
    expect(deliveryDays({ days_min: 1, days_max: 1 }, "rush")).toBe(
      "1 business day"
    )
  })

  it("never lets the maximum fall below the minimum", () => {
    expect(deliveryDays({ days_min: 8, days_max: 2 }, "standard")).toBe(
      "8 business days"
    )
  })
})

describe("speedOf", () => {
  it("reads standard and rush from the option type", () => {
    expect(speedOf({ type: { code: "rush" } })).toBe("rush")
    expect(speedOf({ type: { code: "pickup" } })).toBeNull()
    expect(speedOf({})).toBeNull()
  })
})
