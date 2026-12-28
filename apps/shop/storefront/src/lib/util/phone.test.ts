import { describe, expect, it } from "vitest"
import { normalizePhone, PHONE_HINT, phoneInputProps } from "./phone"

describe("normalizePhone", () => {
  it("writes a ten-digit US number in the house format", () => {
    expect(normalizePhone("616.555.0123")).toEqual({
      phone: "(616) 555-0123",
      error: null,
    })
  })

  it("drops a leading US country code", () => {
    expect(normalizePhone("+1 616 555 0123").phone).toBe("(616) 555-0123")
  })

  it("leaves an international number as typed", () => {
    expect(normalizePhone("+63 917 123 4567")).toEqual({
      phone: "+63 917 123 4567",
      error: null,
    })
  })

  it("accepts an empty field", () => {
    expect(normalizePhone("  ")).toEqual({ phone: "", error: null })
  })

  it("explains a number that is too short or has letters", () => {
    expect(normalizePhone("555-0123").error).toBe(PHONE_HINT)
    expect(normalizePhone("616 CALL NOW").error).toBe(PHONE_HINT)
  })
})

describe("phoneInputProps.pattern", () => {
  it("compiles under the v flag browsers use and accepts written numbers", () => {
    const re = new RegExp(`^(?:${phoneInputProps.pattern})$`, "v")
    expect(re.test("(616) 555-0123")).toBe(true)
    expect(re.test("+44 20 7946 0958")).toBe(true)
    expect(re.test("616-555-abcd")).toBe(false)
  })
})
