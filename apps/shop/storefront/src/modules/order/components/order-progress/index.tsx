import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { proofOf } from "@lib/util/proof"
import { Heading, Text } from "@medusajs/ui"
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
      <Heading level="h2" id="order-progress-heading" className="text-xl-semi">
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
      </Heading>
      <ol
        className="grid grid-cols-1 small:grid-cols-3 gap-3"
        data-testid="order-progress"
      >
        {steps.map((step) => (
          <li
            key={step.label}
            className={`rounded-md border p-3 ${
              step.done
                ? canceled && step.label === "Canceled"
                  ? "border-ui-border-error bg-ui-bg-subtle"
                  : "border-ui-border-interactive bg-ui-bg-subtle"
                : "border-ui-border-base"
            }`}
            aria-current={step.label === current ? "step" : undefined}
          >
            <Text className="txt-medium-plus text-ui-fg-base">
              {step.done ? "✓ " : ""}
              {step.label}
            </Text>
            <Text className="txt-small text-ui-fg-subtle">
              {step.done
                ? step.date
                  ? formatDate(step.date)
                  : "Done"
                : "Not yet"}
            </Text>
          </li>
        ))}
      </ol>
      {canceled ? (
        <Text className="txt-medium text-ui-fg-subtle">
          Any payment taken has been refunded the way you paid, and an unpaid
          invoice is void.
        </Text>
      ) : shipped.length === 0 ? (
        <Text className="txt-medium text-ui-fg-subtle">
          We&apos;ll email you a tracking number as soon as your order ships.
        </Text>
      ) : parcels.length ? (
        <ul className="flex flex-col gap-y-3" data-testid="order-tracking">
          {parcels.map((parcel) => (
            <li
              key={parcel.tracking_number}
              className="flex flex-col gap-y-1 txt-medium"
            >
              <span>
                Tracking number:{" "}
                {parcel.tracking_url ? (
                  <a
                    href={parcel.tracking_url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-ui-fg-interactive"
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
                <Text
                  className="txt-small text-ui-fg-subtle"
                  data-testid="carrier-status"
                >
                  {carrierLine(parcel.status)}
                </Text>
              ) : null}
              {parcel.status?.code === "failure" ? (
                <Text className="txt-small text-ui-fg-base">
                  The carrier reported a delivery problem. Email{" "}
                  <a
                    href={`mailto:${POLICY_FACTS.contactEmail}`}
                    className="underline text-ui-fg-interactive"
                  >
                    {POLICY_FACTS.contactEmail}
                  </a>{" "}
                  and we&apos;ll sort it out with them.
                </Text>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <Text className="txt-medium text-ui-fg-subtle">
          This shipment has no tracking number. Contact us if it hasn&apos;t
          arrived.
        </Text>
      )}
      {!canceled && shipped.length > 0 && (
        <Text className="txt-medium text-ui-fg-subtle">
          Inspect your delivery before opening. If you see a problem, keep the
          package sealed and photograph the issue and label.{" "}
          <LocalizedClientLink href="/policies/returns" className="underline">
            How to request a refund or reprint
          </LocalizedClientLink>
        </Text>
      )}
    </section>
  )
}

export default OrderProgress
