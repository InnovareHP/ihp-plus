import { describe, expect, it, vi } from "vitest"
import medusaError from "./medusa-error"

const logged = vi.spyOn(console, "error").mockImplementation(() => {})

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

  it("stays quiet about a refused sign-in, which only means signed out", () => {
    logged.mockClear()
    expect(() =>
      medusaError(Object.assign(new Error("Unauthorized"), { status: 401 }))
    ).toThrow("Unauthorized")
    expect(logged).not.toHaveBeenCalled()
  })
})
