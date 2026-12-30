import { describe, expect, it } from "vitest"
import { addressLabels, cityLine, needsState } from "./address"

const us = { city: "New York", postal_code: "10118", country_code: "us" }

describe("cityLine", () => {
  it("writes a US address the way the post office does", () => {
    expect(cityLine({ ...us, province: "NY" })).toBe("New York, NY 10118")
    expect(cityLine({ ...us, province: " ny " })).toBe("New York, NY 10118")
  })

  it("leaves no stray comma on an older order without a state", () => {
    expect(cityLine({ ...us, province: null })).toBe("New York 10118")
  })

  it("keeps the postal code first outside the US", () => {
    expect(
      cityLine({
        city: "Makati",
        province: "Metro Manila",
        postal_code: "1200",
        country_code: "ph",
      })
    ).toBe("1200, Makati, Metro Manila")
  })

  it("is empty without an address", () => {
    expect(cityLine(undefined)).toBe("")
  })
})

describe("needsState", () => {
  it("is only for the US", () => {
    expect(needsState("us")).toBe(true)
    expect(needsState("ph")).toBe(false)
    expect(needsState("")).toBe(false)
  })
})

describe("addressLabels", () => {
  it("says ZIP code and State in the US only", () => {
    expect(addressLabels("us")).toEqual({ postal: "ZIP code", state: "State" })
    expect(addressLabels("ph").postal).toBe("Postal code")
  })
})
