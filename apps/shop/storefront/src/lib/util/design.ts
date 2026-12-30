// Mirrors the backend's lib/artwork.ts, which is the check that counts.
export const ARTWORK_ACCEPT = ".pdf,.png,.jpg,.jpeg,.tif,.tiff,.ai,.eps,.psd"
export const MAX_ARTWORK_BYTES = 50 * 1024 * 1024
export const MAX_ARTWORK_FILES = 5
export const BRIEF_MIN = 10
export const BRIEF_MAX = 2000
export const LINK_MAX = 500

export const isShareLink = (link: string) => {
  if (link.length > LINK_MAX) return false
  try {
    return new URL(link).protocol === "https:"
  } catch {
    return false
  }
}

export type DesignKind = "upload" | "request"
// New orders keep only the stored file name; older ones still carry the full link.
export type DesignFile = { name: string; key?: string; url?: string }

/** The file's link through the shop API, which forwards to wherever the file is stored. */
export const fileLink = (file: DesignFile) =>
  file.key
    ? `${
        process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? ""
      }/files/${encodeURIComponent(file.key)}`
    : file.url ?? ""
export type Design = {
  kind: DesignKind
  files: DesignFile[]
  brief?: string
  link?: string
}

export type DraftFile = {
  key: string
  name: string
  url?: string
  stored?: string | null
  error?: string
  warnings?: string[]
}
export type DesignDraft = {
  kind: DesignKind
  files: DraftFile[]
  brief: string
  link: string
}

export const emptyDesign: DesignDraft = {
  kind: "upload",
  files: [],
  brief: "",
  link: "",
}

/** What the add button still needs, or null when the draft can go on a line item. */
export const designBlocker = (draft: DesignDraft): string | null => {
  if (draft.files.some((f) => !f.url && !f.error)) return "Uploading your file…"
  const uploaded = draft.files.filter((f) => f.url).length
  const link = draft.link.trim()
  if (link && !isShareLink(link)) return "Check your design link"
  if (draft.kind === "upload") {
    return uploaded || link ? null : "Add your design to continue"
  }
  return draft.brief.trim().length >= BRIEF_MIN
    ? null
    : "Describe your design to continue"
}

export const designOf = (draft: DesignDraft): Design => ({
  kind: draft.kind,
  files: draft.files.flatMap((f): DesignFile[] =>
    f.stored
      ? [{ key: f.stored, name: f.name }]
      : f.url
      ? [{ url: f.url, name: f.name }]
      : []
  ),
  ...(draft.kind === "request" ? { brief: draft.brief.trim() } : {}),
  ...(draft.link.trim() ? { link: draft.link.trim() } : {}),
})

/** A saved design back in the form's shape, so a shopper can edit it. */
export const draftOf = (design: Design | null): DesignDraft =>
  design
    ? {
        kind: design.kind,
        files: (design.files ?? []).map((file, index) => ({
          key: file.key ?? `saved-${index}`,
          name: file.name,
          url: fileLink(file),
          stored: file.key,
        })),
        brief: design.brief ?? "",
        link: design.link ?? "",
      }
    : emptyDesign

export const readDesign = (
  metadata?: Record<string, unknown> | null
): Design | null => {
  const design = metadata?.design as Design | undefined
  return design?.kind === "upload" || design?.kind === "request" ? design : null
}

export async function uploadArtwork(file: File): Promise<{
  url: string
  key?: string | null
  name: string
  warnings?: string[]
}> {
  if (file.size > MAX_ARTWORK_BYTES) {
    throw new Error("Files can be up to 50 MB.")
  }
  const url = new URL(
    "/store/artwork",
    process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
  )
  url.searchParams.set("name", file.name)
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/octet-stream",
      "x-publishable-api-key":
        process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ?? "",
    },
    body: file,
  }).catch((error) => {
    // A refused origin (SHOP_STORE_CORS) fails exactly like being offline, so log it for whoever debugs.
    console.error("[artwork upload]", error)
    return null
  })
  const body = await response?.json().catch(() => null)
  if (!response?.ok) {
    throw new Error(
      body?.message ??
        "We couldn't upload that file. Try again, or paste a link to your design instead."
    )
  }
  return body as {
    url: string
    key?: string | null
    name: string
    warnings?: string[]
  }
}
