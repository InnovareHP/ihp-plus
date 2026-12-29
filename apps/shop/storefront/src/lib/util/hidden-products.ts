// Delete a line to show that product again; these are hidden until their final photos are ready.
export const HIDDEN_PRODUCTS = ["ihp-leaflets", "ihp-calendar"]

export function withoutHidden<T extends { handle?: string | null }>(
  products: T[]
): T[] {
  return products.filter((p) => !HIDDEN_PRODUCTS.includes(p.handle ?? ""))
}
