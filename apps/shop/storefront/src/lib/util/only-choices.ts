import type { HttpTypes } from "@medusajs/types"

/** Options every variant shares one value for, so shoppers are not asked to pick from one choice. */
export function onlyChoices(
  variants: Pick<HttpTypes.StoreProductVariant, "options">[] | null | undefined
): Record<string, string> {
  const values = new Map<string, Set<string>>()
  for (const { option_id, value } of (variants ?? []).flatMap(
    (variant) => variant.options ?? []
  )) {
    if (!option_id) continue
    values.set(option_id, (values.get(option_id) ?? new Set()).add(value))
  }
  return Object.fromEntries(
    Array.from(values)
      .filter(([, choices]) => choices.size === 1)
      .map(([id, choices]) => [id, Array.from(choices)[0]!])
  )
}
