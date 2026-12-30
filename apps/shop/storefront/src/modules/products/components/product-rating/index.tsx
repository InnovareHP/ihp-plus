import { readRatings } from "@lib/data/reviews"
import StarRating from "@modules/products/components/star-rating"

/** The product's stars under its name, linking down to the reviews; nothing until it has one. */
export default async function ProductRating({
  productId,
}: {
  productId: string
}) {
  const rating = (await readRatings([productId]))[productId]
  if (!rating) return null
  return (
    <a
      href="#reviews-heading"
      className="flex min-h-[44px] items-center gap-x-2 self-start rounded-soft text-sm font-medium text-brand-600 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
    >
      <StarRating rating={rating} />
      Read reviews
    </a>
  )
}
