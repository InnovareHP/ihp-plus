"use client"

import { submitReview } from "@lib/data/reviews"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@medusajs/ui"
import { useState } from "react"

async function photoData(file: File) {
  if (!file.size) return
  if (file.size > 10000000 || !/^image\/(jpeg|png|webp)$/.test(file.type)) throw Error()
  const image = await createImageBitmap(file)
  const scale = Math.min(1, 640 / Math.max(image.width, image.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return canvas.toDataURL("image/jpeg", 0.78)
}

function ReviewForm({ product, orderId }: { product: string; orderId: string }) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState("")
  return (
    <form className="grid gap-3 py-4" onSubmit={async event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      setPending(true)
      try {
        setMessage(await submitReview(product, {
          orderId,
          rating: Number(data.get("rating")),
          comment: String(data.get("comment")),
          photo: await photoData(data.get("photo") as File),
        }))
      } catch {
        setMessage("Check your photo and connection, then try again.")
      } finally {
        setPending(false)
      }
    }}>
      <label>Rating out of 5{" "}
        <select name="rating" required defaultValue="">
          <option disabled value="">Choose</option>
          {[5, 4, 3, 2, 1].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
      <textarea className="rounded-md border p-3" name="comment" required maxLength={1000}
        aria-label="Your review" placeholder="How did your print turn out?" />
      <label>Optional photo (JPEG, PNG or WebP up to 10 MB)
        <input className="block max-w-full" type="file" name="photo" accept="image/jpeg,image/png,image/webp" />
      </label>
      <p>Your review and photo will be public. Only share work you have permission to show. Cover personal and client details.</p>
      <Button type="submit" isLoading={pending} disabled={pending || message.startsWith("Published")}>Publish review</Button>
      <p role="status">{message}</p>
    </form>
  )
}

export default function WriteReview({ order }: { order: HttpTypes.StoreOrder }) {
  if (order.status === "canceled" || !order.fulfillments?.some(f => f.delivered_at && !f.canceled_at)) return null
  const products = new Map(order.items?.map(item => [item.product_id, item.product_title || item.title]))
  return <>{Array.from(products, ([id, title]) => id && (
    <details key={id} className="rounded-md border p-4">
      <summary className="cursor-pointer">Review {title}</summary>
      <ReviewForm product={id} orderId={order.id} />
    </details>
  ))}</>
}
