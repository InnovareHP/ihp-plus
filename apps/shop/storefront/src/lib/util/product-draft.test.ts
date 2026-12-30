import { HttpTypes } from "@medusajs/types"
import { beforeEach, describe, expect, it } from "vitest"
import {
  clearProductDraft,
  readProductDraft,
  saveProductDraft,
} from "./product-draft"

const variant = (id: string, finish: string) =>
  ({
    id,
    options: [{ option_id: "opt_finish", value: finish }],
  } as unknown as HttpTypes.StoreProductVariant)
const product = {
  id: "prod_1",
  variants: [variant("v_matte", "Matte"), variant("v_gloss", "Gloss")],
}
const design = {
  kind: "request" as const,
  brief: "Navy and gold",
  link: "",
  files: [
    { key: "a", name: "logo.png", url: "https://x.co/logo.png" },
    { key: "b", name: "still-uploading.png" },
  ],
}

describe("product draft", () => {
  beforeEach(() => window.sessionStorage.clear())

  it("brings back options, quantity, brief and finished uploads", () => {
    saveProductDraft("prod_1", {
      options: { opt_finish: "Matte" },
      quantity: 1500,
      design,
    })
    expect(readProductDraft(product, null)).toEqual({
      options: { opt_finish: "Matte" },
      quantity: 1500,
      design: { ...design, files: [design.files[0]] },
    })
    clearProductDraft("prod_1")
    expect(readProductDraft(product, null)).toEqual({ options: {} })
  })

  it("lets a shared link choose the variant", () => {
    saveProductDraft("prod_1", {
      options: { opt_finish: "Matte" },
      quantity: 500,
      design,
    })
    expect(readProductDraft(product, "v_gloss").options).toEqual({
      opt_finish: "Gloss",
    })
  })

  it("ignores options the product no longer has and broken storage", () => {
    saveProductDraft("prod_1", {
      options: { opt_finish: "Velvet" },
      quantity: 500,
      design,
    })
    expect(readProductDraft(product, "v_gone").options).toEqual({})
    window.sessionStorage.setItem("ihp-draft:prod_1", "{oops")
    expect(readProductDraft(product, null)).toEqual({ options: {} })
  })
})
