import { describe, expect, it } from "vitest"
import { reportableSearch } from "./search-term"

describe("reportableSearch", () => {
  it("keeps product searches and withholds personal details", () => {
    expect(reportableSearch("  Vinyl Banner 24x36 ")).toBe("vinyl banner 24x36")
    expect(reportableSearch("ana@example.com")).toBe("(withheld)")
    expect(reportableSearch("+1 555 010 9999")).toBe("(withheld)")
  })
})
