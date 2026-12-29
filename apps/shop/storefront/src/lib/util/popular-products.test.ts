import { describe, expect, it } from "vitest"
import { pickPopular, POPULAR_PRODUCTS } from "./popular-products"

const items = (...handles: string[]) => handles.map((handle) => ({ handle }))

describe("pickPopular", () => {
  it("shows the picks in their chosen order", () => {
    const shuffled = items("ihp-notepad", ...[...POPULAR_PRODUCTS].reverse())
    expect(pickPopular(shuffled).map((p) => p.handle)).toEqual(POPULAR_PRODUCTS)
  })

  it("fills the gap when a pick is not for sale", () => {
    const [missing, ...others] = POPULAR_PRODUCTS
    const handles = pickPopular(items("ihp-notepad", ...others)).map(
      (p) => p.handle
    )
    expect(handles).toEqual([...others, "ihp-notepad"])
    expect(handles).not.toContain(missing)
  })
})
