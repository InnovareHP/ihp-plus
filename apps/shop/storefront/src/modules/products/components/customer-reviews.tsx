"use client"

import { readReviews } from "@lib/data/reviews"
import { Button } from "@medusajs/ui"
import { useEffect, useState } from "react"

export default function CustomerReviews({ product }: { product: string }) {
  const [offset, setOffset] = useState(0)
  const [page, setPage] = useState<Awaited<ReturnType<typeof readReviews>>>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    setFailed(false)
    setPage(undefined)
    readReviews(product, offset)
      .then(result => { if (active) setPage(result) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [product, offset])

  return (
    <section className="content-container my-12 space-y-4">
      <h2 className="text-2xl-semi">Customer reviews {page && `(${page.count})`}</h2>
      <p className="text-ui-fg-subtle">
        {failed ? "Reviews are temporarily unavailable." :
          "After delivery, sign in and open your order details to leave a review."}
      </p>
      <div className="grid gap-4 small:grid-cols-3">
        {page?.reviews.map(review => (
          <article key={review.id} className="min-w-0 space-y-3 rounded-lg border p-5">
            <div aria-label={review.rating + " out of 5 stars"}>
              {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)} · Verified purchase
            </div>
            <p className="whitespace-pre-wrap break-words">{review.comment}</p>
            {review.photo && (
              <img loading="lazy" className="max-h-64 rounded-md object-contain"
                src={review.photo} alt="Customer photo of their print" />
            )}
          </article>
        ))}
      </div>
      <div className="flex gap-3">
        {offset > 0 && <Button variant="secondary" onClick={() => setOffset(offset - 6)}>Previous</Button>}
        {page && page.count > offset + 6 &&
          <Button variant="secondary" onClick={() => setOffset(offset + 6)}>Next reviews</Button>}
      </div>
    </section>
  )
}
