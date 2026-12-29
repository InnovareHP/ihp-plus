import { describe, expect, it } from "vitest"
import { onlyChoices } from "./only-choices"

const variant = (options: Record<string, string>) => ({
  options: Object.entries(options).map(
    ([option_id, value]) => ({ option_id, value }) as never
  ),
})

describe("onlyChoices", () => {
  it("picks an option with one value and leaves real choices open", () => {
    expect(
      onlyChoices([
        variant({ size: "Custom", finish: "Matte" }),
        variant({ size: "Custom", finish: "Gloss" }),
      ])
    ).toEqual({ size: "Custom" })
  })

  it("picks everything when there is a single variant", () => {
    expect(onlyChoices([variant({ size: "Custom", finish: "Matte" })])).toEqual(
      {
        size: "Custom",
        finish: "Matte",
      }
    )
  })

  it("copes with a product that has no variants", () => {
    expect(onlyChoices(null)).toEqual({})
  })
})
