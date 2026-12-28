import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { proofOf } from "@lib/util/proof"
import { POLICY_FACTS } from "@modules/policies/content"

type Fulfillment = {
  id: string
  shipped_at?: string | Date | null
  delivered_at?: string | Date | null
  canceled_at?: string | Date | null
  labels?:
    | { tracking_number?: string | null; tracking_url?: string | null }[]
    | null
  carrier_status?: CarrierStatus | null
}

type CarrierStatus = {
  carrier: "dhl" | "fedex"
  code: string
  description: string
  location: string | null
  checked_at: string | null
}

const CARRIERS = { dhl: "DHL", fedex: "FedEx" } as const

const formatTime = (value: string) =>
  new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  })

// The shop checks each carrier every few hours, so the line says when it last looked; this renders on
// the server, hence the zone name.
const carrierLine = (status: CarrierStatus) =>
  [
    `${CARRIERS[status.carrier]}: ${status.description}`,
    status.location,
    status.checked_at ? `updated ${formatTime(status.checked_at)}` : null,
  ]
    .filter(Boolean)
    .join(" · ")

const formatDate = (value: string | Date) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })

type Step = { label: string; done: boolean; date?: string | Date | null }

// A later step being done means every earlier one is, even when staff skipped recording it.
const withEarlierDone = (steps: Step[]) =>
  steps.map((step, index) => ({
    ...step,
    done: steps.slice(index).some((later) => later.done),
  }))

/** Where the order is between placed and delivered, with each parcel's tracking. */
const OrderProgress = ({ order }: { order: HttpTypes.StoreOrder }) => {
  const fulfillments = (
    ((order as { fulfillments?: Fulfillment[] }).fulfillments ??
      []) as Fulfillment[]
  ).filter((f) => !f.canceled_at)
  const canceled = (order as { status?: string }).status === "canceled"
  const proof = proofOf(order)
  const shipped = fulfillments.filter((f) => f.shipped_at)
  const delivered = shipped.filter((f) => f.delivered_at)
  const firstShipped = shipped[0]?.shipped_at
  const lastDelivered = delivered[delivered.length - 1]?.delivered_at

  const steps = canceled
    ? [
        { label: "Placed", done: true, date: order.created_at },
        { label: "Canceled", done: true, date: null },
      ]
    : withEarlierDone([
        { label: "Placed", done: true, date: order.created_at },
        { label: "Proof sent", done: !!proof, date: proof?.sent_at },
        {
          label: "Approved",
          done: proof?.status === "approved",
          date: proof?.approved_at,
        },
        {
          label: "Printing",
          done: !!proof?.printing_at,
          date: proof?.printing_at,
        },
        { label: "Shipped", done: shipped.length > 0, date: firstShipped },
        {
          label: "Delivered",
          done: shipped.length > 0 && delivered.length === shipped.length,
          date: lastDelivered,
        },
      ])
  const current = [...steps].reverse().find((step) => step.done)?.label

  const parcels = shipped.flatMap((f) =>
    (f.labels ?? [])
      .filter((label) => label.tracking_number)
      .map((label) => ({
        ...label,
        status: f.delivered_at ? null : f.carrier_status ?? null,
      }))
  )

  return (
    <section
      aria-labelledby="order-progress-heading"
      className="flex flex-col gap-y-4"
    >
      <h2
        id="order-progress-heading"
        className="text-xl font-semibold leading-[23px] text-ink"
      >
        {canceled
          ? "This order was canceled"
          : current === "Delivered"
          ? "Delivered"
          : current === "Shipped"
          ? "On its way"
          : current === "Printing"
          ? "Printing your order"
          : current === "Approved"
          ? "Proof approved, printing next"
          : current === "Proof sent"
          ? "Your proof is waiting for you"
          : "We're preparing your proof"}
      </h2>
      <ol
        className="grid grid-cols-1 gap-3 xsmall:grid-cols-2 small:grid-cols-3"
        data-testid="order-progress"
      >
        {steps.map((step) => {
          const stopped = canceled && step.label === "Canceled"
          return (
            <li
              key={step.label}
              className={`flex items-start gap-x-3 rounded-[10px] border p-3 ${
                !step.done
                  ? "border-[#d9d9d9]"
                  : stopped
                  ? "border-rose-700"
                  : step.label === current
                  ? "border-brand-600 bg-brand-100"
                  : "border-brand-600"
              }`}
              aria-current={step.label === current ? "step" : undefined}
            >
              <span
                aria-hidden
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  !step.done
                    ? "border-2 border-[#d9d9d9]"
                    : stopped
                    ? "bg-rose-700 text-white"
                    : "bg-brand-600 text-white"
                }`}
              >
                {step.done ? (stopped ? "✕" : "✓") : ""}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold text-ink">
                  {step.label}
                </span>
                <span className="text-xs text-ink-muted">
                  {step.done
                    ? step.date
                      ? formatDate(step.date)
                      : "Done"
                    : "Not yet"}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
      {canceled ? (
        <p className="text-base text-ink-muted">
          Any payment taken has been refunded the way you paid, and an unpaid
          invoice is void.
        </p>
      ) : shipped.length === 0 ? (
        <p className="text-base text-ink-muted">
          We&apos;ll email you a tracking number as soon as your order ships.
        </p>
      ) : parcels.length ? (
        <ul className="flex flex-col gap-y-3" data-testid="order-tracking">
          {parcels.map((parcel) => (
            <li
              key={parcel.tracking_number}
              className="flex flex-col gap-y-1 rounded-[10px] border border-[#d9d9d9] p-4 text-base text-ink"
            >
              <span className="break-words">
                Tracking number:{" "}
                {parcel.tracking_url ? (
                  <a
                    href={parcel.tracking_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-brand-600 underline underline-offset-4 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                  >
                    {parcel.tracking_number}
                  </a>
                ) : (
                  <span className="font-semibold">
                    {parcel.tracking_number}
                  </span>
                )}
              </span>
              {parcel.status ? (
                <p
                  className="text-sm text-ink-muted"
                  data-testid="carrier-status"
                >
                  {carrierLine(parcel.status)}
                </p>
              ) : null}
              {parcel.status?.code === "failure" ? (
                <p className="text-sm text-ink">
                  The carrier reported a delivery problem. Email{" "}
                  <a
                    href={`mailto:${POLICY_FACTS.contactEmail}`}
                    className="break-words text-brand-600 underline underline-offset-4 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                  >
                    {POLICY_FACTS.contactEmail}
                  </a>{" "}
                  and we&apos;ll sort it out with them.
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-base text-ink-muted">
          This shipment has no tracking number. Contact us if it hasn&apos;t
          arrived.
        </p>
      )}
      {!canceled && shipped.length > 0 && (
        <p className="text-base text-ink-muted">
          Inspect your delivery before opening. If you see a problem, keep the
          package sealed and photograph the issue and label.{" "}
          <LocalizedClientLink
            href="/policies/returns"
            className="text-brand-600 underline underline-offset-4 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            How to request a refund or reprint
          </LocalizedClientLink>
        </p>
      )}
    </section>
  )
}

export default OrderProgress
