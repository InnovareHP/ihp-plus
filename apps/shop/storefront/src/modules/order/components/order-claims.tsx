"use client"

import { useEffect, useState } from "react"
import { Button } from "@medusajs/ui"
import type { HttpTypes } from "@medusajs/types"
import { fileClaim, getClaims, type Claim } from "@lib/data/claims"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const instructions = {
  "Damage": "Photograph visible damage and the shipping label before opening. For hidden damage, show the affected prints.",
  "Wrong product": "Show the product label and the incorrect item in its packaging.",
  "Print defect": "Show the defect up close and explain how it differs from your approved proof.",
  "Missing items": "Show the contents and packing slip. Tell us how many arrived.",
  "Lost shipment": "Include your tracking number and the last tracking update.",
  "Late delivery": "Include your expected delivery date and any rush deadline.",
  "Cancellation": "Explain the change needed. Submitting this form does not stop production.",
  "Other": "Describe the problem and the outcome you would like.",
}

type Props = { order: HttpTypes.StoreOrder }
const field = "block w-full rounded-md border border-ui-border-base bg-white p-2 mt-1"

function RequestForm({ order, previous, onSaved }: Props & { previous?: Claim; onSaved: (claim: Claim) => void }) {
  const [item, setItem] = useState(previous?.item_id || order.items?.[0]?.id)
  const [issue, setIssue] = useState<keyof typeof instructions>("Damage")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const required = !previous && ["Damage", "Wrong product", "Print defect", "Missing items"].includes(issue)
  const max = order.items?.find(i => i.id === item)?.quantity

  return (
    <form className="grid gap-4 py-4" onSubmit={async e => {
      e.preventDefault()
      const data = new FormData(e.currentTarget)
      const attachments = data.getAll("files").filter((f): f is File => typeof f !== "string" && f.size > 0)
      if (attachments.reduce((n, f) => n + f.size, 0) > 6 * 1024 * 1024) return setError("Choose smaller files, up to 6 MB total.")
      if (required && !attachments.some(f => f.type.startsWith("image/"))) return setError("Include at least one photo.")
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
    }}>
      {previous ? <>
        <input type="hidden" name="reply" value={previous.id} />
        <input type="hidden" name="item" value={previous.item_id} />
      </> : <>
        <label>Product
          <select className={field} name="item" required value={item} onChange={e => setItem(e.target.value)}>
            {order.items?.map(i => <option key={i.id} value={i.id}>{i.title} {i.variant_title} × {i.quantity}</option>)}
          </select>
        </label>
        <label>Affected quantity (up to {max})
          <input className={field} name="quantity" type="number" min={1} max={max} defaultValue={1} required />
        </label>
        <label>Issue
          <select name="issue" className={field} value={issue} onChange={e => setIssue(e.target.value as keyof typeof instructions)}>
            {Object.keys(instructions).map(i => <option key={i}>{i}</option>)}
          </select>
        </label>
        <p className="text-ui-fg-subtle">{instructions[issue]}</p>
        <label>Preferred resolution
          <select name="preference" className={field}><option>Refund</option><option>Replacement</option><option>Reprint</option></select>
        </label>
      </>}
      <label>{previous ? "Your response" : "What happened?"}
        <textarea className={field} required name="message" maxLength={2000} rows={4} />
      </label>
      <label>Private evidence {required ? "(photo required)" : "(optional)"}
        <input className="block my-2 w-full" name="files" type="file" multiple required={required} accept="image/jpeg,image/png,image/webp,video/mp4" />
        Up to 4 JPEG, PNG or WebP photos and 1 MP4, 6 MB total.
      </label>
      <label><input name="accepted" type="checkbox" required /> I have read the{" "}
        <LocalizedClientLink className="underline" target="_blank" rel="noopener noreferrer" href="/policies/returns">refund policy</LocalizedClientLink>{" "}
        and confirm these details are accurate.
      </label>
      {error && <p role="alert" className="text-ui-fg-error">{error}</p>}
      <Button type="submit" disabled={busy} isLoading={busy}>{previous ? "Send response" : "Submit claim"}</Button>
    </form>
  )
}

export default function OrderClaims({ order }: Props) {
  const [claims, setClaims] = useState<Claim[]>()
  const [error, setError] = useState(false)
  const [notice, setNotice] = useState("")
  useEffect(() => {
    let active = true
    getClaims(order.id).then(data => { if (active) setClaims(data.claims) })
      .catch(() => { if (active) setError(true) })
    return () => { active = false }
  }, [order.id])
  const remaining = order.items?.filter(item => !claims?.some(c => c.item_id === item.id))
  function saved(claim: Claim) {
    setClaims(old => [claim, ...(old || []).filter(c => c.id !== claim.id)])
    setNotice("Thank you. Your submission is recorded and awaiting review.")
  }
  if (error) return <p>Claims are unavailable. Refresh or contact support below.</p>
  if (!claims) return <p>Checking claims…</p>
  return (
    <section className="space-y-3 rounded-lg border p-4 text-sm">
      <h2 className="text-xl-semi">Order support</h2>
      {notice && <p role="status">{notice}</p>}
      {claims.map(c => <div key={c.id} className="space-y-2 border-t pt-3">
        <strong>{c.product} · {c.issue} · {c.status}</strong>
        <p className="text-ui-fg-subtle">Claim {c.id.slice(0, 8)}</p>
        {c.history.map((event, i) => <div key={i}>
          <p>{new Date(event.at).toLocaleDateString()} · {event.action} {event.attachments ? "· " + event.attachments + " files" : ""}</p>
          <p className="whitespace-pre-wrap break-words text-ui-fg-subtle">{event.message}</p>
        </div>)}
        {c.status === "Awaiting evidence" && <RequestForm order={order} previous={c} onSaved={saved} />}
      </div>)}
      {order.status !== "canceled" && !!remaining?.length &&
        <details key={claims.length}>
          <summary className="cursor-pointer font-semibold">Report an issue</summary>
          <p className="mt-3">Order #{order.display_id} · {order.email}. Report within 14 days of delivery. Late requests receive manual review.</p>
          <RequestForm order={{ ...order, items: remaining }} onSaved={saved} />
        </details>}
    </section>
  )
}
