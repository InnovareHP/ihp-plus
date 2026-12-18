import { describe, expect, it } from "vitest"
import {
  designBlocker,
  designOf,
  emptyDesign,
  isShareLink,
  readDesign,
  type DesignDraft,
} from "./design"

const draft = (changes: Partial<DesignDraft>): DesignDraft => ({
  ...emptyDesign,
  ...changes,
})

describe("isShareLink", () => {
  it("accepts an https link only", () => {
    expect(isShareLink("https://drive.google.com/file/d/abc")).toBe(true)
    expect(isShareLink("http://example.com/art.pdf")).toBe(false)
    expect(isShareLink("not a link")).toBe(false)
  })

  it("refuses a link past the length cap", () => {
    expect(isShareLink(`https://example.com/${"a".repeat(600)}`)).toBe(false)
  })
})

describe("designBlocker", () => {
  it("asks for a design before an upload line can be added", () => {
    expect(designBlocker(draft({}))).toBe("Add your design to continue")
  })

  it("waits while a file is still uploading", () => {
    expect(
      designBlocker(draft({ files: [{ key: "1", name: "card.pdf" }] }))
    ).toBe("Uploading your file…")
  })

  it("lets an uploaded file or a share link through", () => {
    expect(
      designBlocker(
        draft({
          files: [{ key: "1", name: "card.pdf", url: "https://x/card.pdf" }],
        })
      )
    ).toBeNull()
    expect(
      designBlocker(draft({ link: "https://dropbox.com/s/card" }))
    ).toBeNull()
  })

  it("flags a link that is not https", () => {
    expect(designBlocker(draft({ link: "ftp://example.com/card" }))).toBe(
      "Check your design link"
    )
  })

  it("needs a brief of at least ten characters for a design request", () => {
    expect(designBlocker(draft({ kind: "request", brief: "Logo" }))).toBe(
      "Describe your design to continue"
    )
    expect(
      designBlocker(draft({ kind: "request", brief: "Blue logo, white text" }))
    ).toBeNull()
  })
})

describe("designOf", () => {
  it("keeps only uploaded files and trims the brief and link", () => {
    expect(
      designOf(
        draft({
          kind: "request",
          brief: "  Blue logo, white text  ",
          link: " https://x/ref ",
          files: [
            { key: "1", name: "done.png", url: "https://x/done.png" },
            { key: "2", name: "bad.exe", error: "Not allowed" },
          ],
        })
      )
    ).toEqual({
      kind: "request",
      files: [{ url: "https://x/done.png", name: "done.png" }],
      brief: "Blue logo, white text",
      link: "https://x/ref",
    })
  })
})

describe("readDesign", () => {
  it("reads a stored design and ignores anything else", () => {
    const design = { kind: "upload", files: [] }
    expect(readDesign({ design })).toEqual(design)
    expect(readDesign({ design: { kind: "other" } })).toBeNull()
    expect(readDesign(null)).toBeNull()
  })
})
