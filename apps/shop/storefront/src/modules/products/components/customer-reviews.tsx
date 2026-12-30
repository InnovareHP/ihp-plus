"use client"

import { readReviews } from "@lib/data/reviews"
import ShopButton from "@modules/common/components/shop-button"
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
      .then((result) => {
        if (active) setPage(result)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [product, offset])

  const pager =
    "inline-flex min-h-[44px] items-center justify-center rounded-base border border-ink px-[22px] text-sm font-semibold uppercase text-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
  const empty = page && page.count === 0

  return (
    <section
      aria-labelledby="reviews-heading"
      className="shop-container flex flex-col gap-y-6 py-16 small:gap-y-[39px] small:pb-[49px] small:pt-[90px]"
    >
      <h2
        id="reviews-heading"
        className="scroll-mt-32 font-display text-[40px] font-semibold leading-[1.2] text-ink small:text-[48px]"
      >
        Customer reviews {page && page.count > 0 && `(${page.count})`}
      </h2>
      {failed || empty || !page ? (
        <div
          className="flex flex-col items-center gap-y-6 rounded-[10px] bg-canvas px-6 py-12 text-center"
          aria-busy={!page && !failed}
        >
          <p className="max-w-[880px] text-base text-ink small:text-xl">
            {failed
              ? "Reviews are temporarily unavailable. Please check back soon."
              : empty
              ? "There are no reviews for this product yet. Bought it? After delivery, sign in and open your order to leave one."
              : "Loading reviews…"}
          </p>
          {empty && (
            <ShopButton href="/account/orders" className="min-w-[171px]">
              Add a review
            </ShopButton>
          )}
        </div>
      ) : (
        <>
          <p className="text-base text-ink-muted">
            After delivery, sign in and open your order details to leave a
            review.
          </p>
          <div className="grid gap-5 small:grid-cols-3">
            {page.reviews.map((review) => (
              <article
                key={review.id}
                className="min-w-0 space-y-3 rounded-[10px] bg-canvas p-6"
              >
                <p className="text-sm text-ink-muted">
                  <span
                    role="img"
                    aria-label={review.rating + " out of 5 stars"}
                    className="mr-2 text-lg tracking-[2px] text-brand-600"
                  >
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </span>
                  Verified purchase
                </p>
                <p className="whitespace-pre-wrap break-words text-base text-ink">
                  {review.comment}
                </p>
                {review.photo && (
                  <img
                    loading="lazy"
                    className="max-h-64 rounded-[10px] object-contain"
                    src={review.photo}
                    alt="Customer photo of their print"
                  />
                )}
              </article>
            ))}
          </div>
        </>
      )}
      {page && page.count > 0 && (
        <div className="flex gap-3">
          {offset > 0 && (
            <button
              type="button"
              className={pager}
              onClick={() => setOffset(offset - 6)}
            >
              Previous
            </button>
          )}
          {page.count > offset + 6 && (
            <button
              type="button"
              className={pager}
              onClick={() => setOffset(offset + 6)}
            >
              Next reviews
            </button>
          )}
        </div>
      )}
    </section>
  )
}
