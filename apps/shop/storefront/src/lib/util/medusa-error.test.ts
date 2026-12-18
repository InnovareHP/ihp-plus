import { describe, expect, it, vi } from "vitest"
import medusaError from "./medusa-error"

vi.spyOn(console, "error").mockImplementation(() => {})

describe("medusaError", () => {
  it("passes the shop's own reason through without a technical prefix", () => {
    expect(() =>
      medusaError(new Error("Country gb is not part of the region"))
    ).toThrow(/^Country gb is not part of the region$/)
  })

  it("falls back to plain words when the error has no message", () => {
    expect(() => medusaError({})).toThrow("Something went wrong. Try again.")
  })

  it("reads the message from an axios-style response", () => {
    expect(() =>
      medusaError({
        response: { status: 400, data: { message: "invalid code" } },
      })
    ).toThrow("Invalid code.")
  })
})
