const POINTS = [
  {
    title: "Proof before print",
    body: "You approve every design before we print it.",
  },
  {
    title: "We reprint our mistakes",
    body: "If an error is ours, we reprint it at no cost.",
  },
  {
    title: "Your file or our designers",
    body: "Upload artwork, share a link, or let our team design it.",
  },
  {
    title: "Fast when you need it",
    body: "Rush delivery in 2–3 business days after approval.",
  },
]

export default function TrustStrip() {
  return (
    <section
      aria-label="Why order from IHP+"
      className="border-b border-ui-border-base"
    >
      <ul className="content-container grid grid-cols-1 xsmall:grid-cols-2 medium:grid-cols-4 gap-6 py-10">
        {POINTS.map((point) => (
          <li key={point.title} className="flex flex-col gap-y-1">
            <span className="text-base-semi text-ui-fg-base">
              {point.title}
            </span>
            <span className="text-small-regular text-ui-fg-subtle">
              {point.body}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
