"use client"

import { submitReview } from "@lib/data/reviews"
import { HttpTypes } from "@medusajs/types"
import { useState } from "react"

const field =
  "rounded-base border border-ink bg-white text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"

async function photoData(file: File) {
  if (!file.size) return
  if (file.size > 10000000 || !/^image\/(jpeg|png|webp)$/.test(file.type))
    throw Error()
  const image = await createImageBitmap(file)
  const scale = Math.min(1, 640 / Math.max(image.width, image.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return canvas.toDataURL("image/jpeg", 0.78)
}

function ReviewForm({
  product,
  orderId,
}: {
  product: string
  orderId: string
}) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState("")
  return (
    <form
      className="grid gap-3 py-4"
      onSubmit={async (event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setPending(true)
        try {
          setMessage(
            await submitReview(product, {
              orderId,
              rating: Number(data.get("rating")),
              comment: String(data.get("comment")),
              photo: await photoData(data.get("photo") as File),
            })
          )
        } catch {
          setMessage("Check your photo and connection, then try again.")
        } finally {
          setPending(false)
        }
      }}
    >
      <label className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
        Rating out of 5{" "}
        <select
          className={`${field} h-11 px-3`}
          name="rating"
          required
          defaultValue=""
        >
          <option disabled value="">
            Choose
          </option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <textarea
        className={`${field} p-3`}
        name="comment"
        required
        maxLength={1000}
        aria-label="Your review"
        placeholder="How did your print turn out?"
      />
      <label className="text-sm font-medium text-ink">
        Optional photo (JPEG, PNG or WebP up to 10 MB)
        <input
          className="mt-2 block max-w-full text-sm font-normal text-ink file:mr-3 file:min-h-[44px] file:rounded-base file:border file:border-ink file:bg-white file:px-4 file:text-sm file:font-semibold file:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          type="file"
          name="photo"
          accept="image/jpeg,image/png,image/webp"
        />
      </label>
      <p className="text-sm text-ink-muted">
        Your review and photo will be public. Only share work you have
        permission to show. Cover personal and client details.
      </p>
      <button
        type="submit"
        aria-busy={pending}
        disabled={pending || message.startsWith("Published")}
        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-base bg-brand-600 px-[22px] text-sm font-semibold uppercase text-white transition-colors hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#d9d9d9] disabled:text-ink-muted motion-reduce:transition-none xsmall:w-fit"
      >
        {pending ? "Publishing…" : "Publish review"}
      </button>
      <p role="status" className="text-sm text-ink">
        {message}
      </p>
    </form>
  )
}

export default function WriteReview({
  order,
}: {
  order: HttpTypes.StoreOrder
}) {
  if (
    order.status === "canceled" ||
    !order.fulfillments?.some((f) => f.delivered_at && !f.canceled_at)
  )
    return null
  const products = new Map(
    order.items?.map((item) => [
      item.product_id,
      item.product_title || item.title,
    ])
  )
  return (
    <>
      {Array.from(
        products,
        ([id, title]) =>
          id && (
            <details
              key={id}
              className="rounded-[10px] border border-[#d9d9d9] px-5 py-2"
            >
              <summary className="flex min-h-[44px] cursor-pointer items-center break-words text-base font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                Review {title}
              </summary>
              <ReviewForm product={id} orderId={order.id} />
            </details>
          )
      )}
    </>
  )
}
