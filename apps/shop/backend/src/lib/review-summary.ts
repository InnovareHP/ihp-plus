export type ReviewSummary = { count: number; average: number }

/** Review count and average, to one decimal, for each product that has any. */
export function summarizeReviews(
  rows: { product_id: string; rating: number }[],
): Record<string, ReviewSummary> {
  const totals = new Map<string, { count: number; sum: number }>()
  for (const { product_id, rating } of rows) {
    const total = totals.get(product_id) ?? { count: 0, sum: 0 }
    totals.set(product_id, { count: total.count + 1, sum: total.sum + rating })
  }
  return Object.fromEntries(
    [...totals].map(([id, { count, sum }]) => [
      id,
      { count, average: Math.round((sum / count) * 10) / 10 },
    ]),
  )
}
