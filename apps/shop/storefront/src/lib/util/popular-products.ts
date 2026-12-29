// The home page's "Popular products", in display order; edit this list to change them.
export const POPULAR_PRODUCTS = [
  "ihp-business-card",
  "ihp-stickers",
  "ihp-flyer",
  "ihp-trifold-brochure",
  "ihp-wooden-coaster",
  "ihp-folder",
]

/** The hand-picked products first, topped up with others if a pick is missing or unpublished. */
export function pickPopular<T extends { handle?: string | null }>(
  products: T[]
): T[] {
  const picks = POPULAR_PRODUCTS.flatMap(
    (handle) => products.find((p) => p.handle === handle) ?? []
  )
  const rest = products.filter((p) => !picks.includes(p))
  return [...picks, ...rest].slice(0, POPULAR_PRODUCTS.length)
}
