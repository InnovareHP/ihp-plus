import { describe, expect, it } from "vitest"
import { MIN_PASSWORD_LENGTH, newPasswordProblem } from "./password"

describe("newPasswordProblem", () => {
  it("asks for the minimum length", () => {
    expect(newPasswordProblem("short", "short")).toBe(
      `Use at least ${MIN_PASSWORD_LENGTH} characters for the new password.`
    )
  })

  it("catches two passwords that differ", () => {
    expect(newPasswordProblem("long-enough-1", "long-enough-2")).toBe(
      "The two new passwords don't match."
    )
  })

  it("passes a long, matching pair", () => {
    expect(newPasswordProblem("long-enough-1", "long-enough-1")).toBeNull()
  })
})
