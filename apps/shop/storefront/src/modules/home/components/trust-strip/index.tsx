import {
  ArrowPath,
  BoltSolid,
  CheckCircle,
  PencilSquare,
} from "@medusajs/icons"

const points = (rushDays: string) => [
  {
    Icon: CheckCircle,
    title: "Proof before print",
    body: "You approve every design before we print it.",
  },
  {
    Icon: ArrowPath,
    title: "We reprint our mistakes",
    body: "If an error is ours, we reprint it at no cost.",
  },
  {
    Icon: PencilSquare,
    title: "Your file or our designers",
    body: "Upload artwork, share a link, or let our team design it.",
  },
  {
    Icon: BoltSolid,
    title: "Fast when you need it",
    body: `Rush delivery in ${rushDays} after approval.`,
  },
]

export default function TrustStrip({ rushDays }: { rushDays: string }) {
  return (
    <section
      aria-label="Why order from IHP+"
      className="border-b border-ui-border-base bg-white"
    >
      <ul className="content-container grid grid-cols-1 xsmall:grid-cols-2 medium:grid-cols-4 gap-6 py-8">
        {points(rushDays).map(({ Icon, title, body }) => (
          <li key={title} className="flex items-start gap-x-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600"
            >
              <Icon />
            </span>
            <span className="flex flex-col gap-y-1">
              <span className="text-base-semi text-ui-fg-base">{title}</span>
              <span className="text-small-regular text-ui-fg-subtle">
                {body}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
