"use client"

import { useEffect, useState } from "react"
import type { HttpTypes } from "@medusajs/types"
import { fileClaim, getClaims, type Claim } from "@lib/data/claims"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const instructions = {
  Damage:
    "Photograph visible damage and the shipping label before opening. For hidden damage, show the affected prints.",
  "Wrong product":
    "Show the product label and the incorrect item in its packaging.",
  "Print defect":
    "Show the defect up close and explain how it differs from your approved proof.",
  "Missing items":
    "Show the contents and packing slip. Tell us how many arrived.",
  "Lost shipment": "Include your tracking number and the last tracking update.",
  "Late delivery": "Include your expected delivery date and any rush deadline.",
  Cancellation:
    "Explain the change needed. Submitting this form does not stop production.",
  Other: "Describe the problem and the outcome you would like.",
}

type Props = { order: HttpTypes.StoreOrder }
const fieldBase =
  "mt-1 block w-full rounded-base border border-ink bg-white text-sm font-normal text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
const field = `${fieldBase} h-11 px-4`
const label = "block text-sm font-medium text-ink"
const link =
  "text-brand-600 underline underline-offset-4 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"

function RequestForm({
  order,
  previous,
  onSaved,
}: Props & { previous?: Claim; onSaved: (claim: Claim) => void }) {
  const [item, setItem] = useState(previous?.item_id || order.items?.[0]?.id)
  const [issue, setIssue] = useState<keyof typeof instructions>("Damage")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const required =
    !previous &&
    ["Damage", "Wrong product", "Print defect", "Missing items"].includes(issue)
  const max = order.items?.find((i) => i.id === item)?.quantity

  return (
    <form
      className="grid gap-4 py-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const attachments = data
          .getAll("files")
          .filter((f): f is File => typeof f !== "string" && f.size > 0)
        if (attachments.reduce((n, f) => n + f.size, 0) > 6 * 1024 * 1024)
          return setError("Choose smaller files, up to 6 MB total.")
        if (required && !attachments.some((f) => f.type.startsWith("image/")))
          return setError("Include at least one photo.")
        setBusy(true)
        setError("")
        try {
          const result = await fileClaim(order.id, data)
          if ("error" in result) setError(result.error)
          else onSaved(result.claim)
        } catch {
          setError("Unable to confirm submission. Refresh before retrying.")
        } finally {
          setBusy(false)
        }
      }}
    >
      {previous ? (
        <>
          <input type="hidden" name="reply" value={previous.id} />
          <input type="hidden" name="item" value={previous.item_id} />
        </>
      ) : (
        <>
          <label className={label}>
            Product
            <select
              className={field}
              name="item"
              required
              value={item}
              onChange={(e) => setItem(e.target.value)}
            >
              {order.items?.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.title} {i.variant_title} × {i.quantity}
                </option>
              ))}
            </select>
          </label>
          <label className={label}>
            Affected quantity (up to {max})
            <input
              className={field}
              name="quantity"
              type="number"
              min={1}
              max={max}
              defaultValue={1}
              required
            />
          </label>
          <label className={label}>
            Issue
            <select
              name="issue"
              className={field}
              value={issue}
              onChange={(e) =>
                setIssue(e.target.value as keyof typeof instructions)
              }
            >
              {Object.keys(instructions).map((i) => (
                <option key={i}>{i}</option>
              ))}
            </select>
          </label>
          <p className="text-sm text-ink-muted">{instructions[issue]}</p>
          <label className={label}>
            Preferred resolution
            <select name="preference" className={field}>
              <option>Refund</option>
              <option>Replacement</option>
              <option>Reprint</option>
            </select>
          </label>
        </>
      )}
      <label className={label}>
        {previous ? "Your response" : "What happened?"}
        <textarea
          className={`${fieldBase} px-4 py-3`}
          required
          name="message"
          maxLength={2000}
          rows={4}
        />
      </label>
      <label className={label}>
        Private evidence {required ? "(photo required)" : "(optional)"}
        <input
          className="my-2 block w-full max-w-full text-sm text-ink file:mr-3 file:min-h-[44px] file:rounded-base file:border file:border-ink file:bg-white file:px-4 file:text-sm file:font-semibold file:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          name="files"
          type="file"
          multiple
          required={required}
          accept="image/jpeg,image/png,image/webp,video/mp4"
        />
        <span className="block font-normal text-ink-muted">
          Up to 4 JPEG, PNG or WebP photos and 1 MP4, 6 MB total.
        </span>
      </label>
      <label className="flex items-start gap-x-2 text-sm text-ink">
        <input
          className="mt-0.5 h-5 w-5 shrink-0 accent-brand-600"
          name="accepted"
          type="checkbox"
          required
        />
        <span>
          {" "}
          I have read the{" "}
          <LocalizedClientLink
            className={link}
            target="_blank"
            rel="noopener noreferrer"
            href="/policies/returns"
          >
            refund policy
          </LocalizedClientLink>{" "}
          and confirm these details are accurate.
        </span>
      </label>
      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        aria-busy={busy}
        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-base bg-brand-600 px-[22px] text-sm font-semibold uppercase text-white transition-colors hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#d9d9d9] disabled:text-ink-muted motion-reduce:transition-none xsmall:w-fit"
      >
        {busy ? "Sending…" : previous ? "Send response" : "Submit claim"}
      </button>
    </form>
  )
}

export default function OrderClaims({ order }: Props) {
  const [claims, setClaims] = useState<Claim[]>()
  const [error, setError] = useState(false)
  const [notice, setNotice] = useState("")
  useEffect(() => {
    let active = true
    getClaims(order.id)
      .then((data) => {
        if (active) setClaims(data.claims)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [order.id])
  const remaining = order.items?.filter(
    (item) => !claims?.some((c) => c.item_id === item.id)
  )
  function saved(claim: Claim) {
    setClaims((old) => [claim, ...(old || []).filter((c) => c.id !== claim.id)])
    setNotice("Thank you. Your submission is recorded and awaiting review.")
  }
  if (error)
    return (
      <p className="text-sm text-ink-muted">
        Claims are unavailable. Refresh or contact support below.
      </p>
    )
  if (!claims)
    return (
      <p className="text-sm text-ink-muted" aria-busy>
        Checking claims…
      </p>
    )
  return (
    <section className="flex flex-col gap-y-4 rounded-[10px] border border-[#d9d9d9] p-5 text-sm text-ink">
      <h2 className="text-xl font-semibold leading-[23px] text-ink">
        Order support
      </h2>
      {notice && (
        <p role="status" className="rounded-[10px] bg-mint-100 p-3 text-ink">
          {notice}
        </p>
      )}
      {claims.map((c) => (
        <div
          key={c.id}
          className="flex flex-col gap-y-2 border-t border-[#d9d9d9] pt-4"
        >
          <strong className="break-words font-semibold">
            {c.product} · {c.issue} · {c.status}
          </strong>
          <p className="text-ink-muted">Claim {c.id.slice(0, 8)}</p>
          {c.history.map((event, i) => (
            <div key={i}>
              <p>
                {new Date(event.at).toLocaleDateString()} · {event.action}{" "}
                {event.attachments ? "· " + event.attachments + " files" : ""}
              </p>
              <p className="whitespace-pre-wrap break-words text-ink-muted">
                {event.message}
              </p>
            </div>
          ))}
          {c.status === "Awaiting evidence" && (
            <RequestForm order={order} previous={c} onSaved={saved} />
          )}
        </div>
      ))}
      {order.status !== "canceled" && !!remaining?.length && (
        <details key={claims.length} className="border-t border-[#d9d9d9] pt-2">
          <summary className="flex min-h-[44px] cursor-pointer items-center font-semibold text-brand-600 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
            Report an issue
          </summary>
          <p className="mt-3 break-words">
            Order #{order.display_id} · {order.email}. Report within 14 days of
            delivery. Late requests receive manual review.
          </p>
          <RequestForm order={{ ...order, items: remaining }} onSaved={saved} />
        </details>
      )}
    </section>
  )
}
