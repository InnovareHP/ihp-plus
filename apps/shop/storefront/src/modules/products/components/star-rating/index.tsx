import type { Rating } from "@lib/data/reviews"

export interface StarRatingProps {
  rating: Rating
  className?: string
}

export default function StarRating({ rating, className }: StarRatingProps) {
  const average = rating.average.toFixed(1)
  const count = rating.count.toLocaleString("en-US")
  return (
    <span
      role="img"
      aria-label={`Rated ${average} out of 5 from ${count} ${
        rating.count === 1 ? "review" : "reviews"
      }`}
      className={["flex items-center gap-x-1 text-sm", className ?? ""].join(
        " "
      )}
    >
      <span className="text-base leading-none text-brand-600">★</span>
      <span className="font-semibold text-ink">{average}</span>
      <span className="text-ink-muted">({count})</span>
    </span>
  )
}
