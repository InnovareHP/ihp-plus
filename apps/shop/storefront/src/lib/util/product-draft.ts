import type { HttpTypes } from "@medusajs/types"
import { emptyDesign, type DesignDraft } from "./design"

export type ProductDraft = {
  options: Record<string, string>
  quantity?: number
  design?: DesignDraft
}

type DraftProduct = Pick<HttpTypes.StoreProduct, "id" | "variants">

const storageKey = (productId: string) => `ihp-draft:${productId}`

const optionsOf = (variant: HttpTypes.StoreProductVariant) =>
  Object.fromEntries(
    (variant.options ?? []).flatMap((o) =>
      o.option_id ? [[o.option_id, o.value] as const] : []
    )
  )

function readStored(productId: string): Partial<ProductDraft> {
  try {
    const saved = JSON.parse(
      window.sessionStorage.getItem(storageKey(productId)) ?? "{}"
    )
    return saved && typeof saved === "object" ? saved : {}
  } catch {
    return {}
  }
}

function readStoredDesign(value: unknown): DesignDraft | undefined {
  const design = value as Partial<DesignDraft> | undefined
  if (design?.kind !== "upload" && design?.kind !== "request") return undefined
  return {
    ...emptyDesign,
    kind: design.kind,
    brief: typeof design.brief === "string" ? design.brief : "",
    link: typeof design.link === "string" ? design.link : "",
    files: Array.isArray(design.files)
      ? design.files.filter((file) => file?.key && file.name && file.url)
      : [],
  }
}

/** What the shopper had chosen before a refresh; a variant in the link wins over what the tab remembers. */
export function readProductDraft(
  product: DraftProduct,
  linkedVariantId: string | null
): ProductDraft {
  const stored = readStored(product.id)
  const variants = product.variants ?? []
  const linked = variants.find((variant) => variant.id === linkedVariantId)
  // An option the shop has since removed would leave a choice nobody can see or change.
  const offered = Object.entries(stored.options ?? {}).filter(([id, value]) =>
    variants.some((variant) => optionsOf(variant)[id] === value)
  )
  return {
    options: linked ? optionsOf(linked) : Object.fromEntries(offered),
    quantity:
      typeof stored.quantity === "number" && stored.quantity > 0
        ? stored.quantity
        : undefined,
    design: readStoredDesign(stored.design),
  }
}

export function saveProductDraft(
  productId: string,
  draft: {
    options: Record<string, string | undefined>
    quantity: number
    design: DesignDraft
  }
) {
  try {
    window.sessionStorage.setItem(
      storageKey(productId),
      // A half-sent upload cannot resume after a refresh, so only finished files are kept.
      JSON.stringify({
        ...draft,
        design: {
          ...draft.design,
          files: draft.design.files.filter((file) => file.url),
        },
      })
    )
  } catch {
    // Private browsing or a full store only costs the shopper their draft.
  }
}

export function clearProductDraft(productId: string) {
  try {
    window.sessionStorage.removeItem(storageKey(productId))
  } catch {
    // Nothing was stored if storage is off.
  }
}
