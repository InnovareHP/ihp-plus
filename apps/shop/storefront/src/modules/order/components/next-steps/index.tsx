import LocalizedClientLink from "@modules/common/components/localized-client-link"

const STEPS = [
  {
    title: "We send your proof",
    body: "Our team checks your artwork and emails you a free digital proof.",
  },
  {
    title: "You approve it",
    body: "Approve it or ask for changes. Nothing prints until you say yes.",
  },
  {
    title: "We print",
    body: "Production starts as soon as you approve.",
  },
  {
    title: "We ship",
    body: "You get a tracking link by email when it leaves.",
  },
]

export default function NextSteps({ orderId }: { orderId: string }) {
  return (
    <section
      aria-labelledby="next-steps-heading"
      className="flex flex-col gap-y-5 rounded-[10px] bg-canvas p-5 small:p-7"
    >
      <h2
        id="next-steps-heading"
        className="text-xl font-semibold leading-[23px] text-ink"
      >
        What happens next
      </h2>
      <ol className="grid grid-cols-1 gap-5 xsmall:grid-cols-2">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-x-3">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white"
            >
              {index + 1}
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-ink">{step.title}</h3>
              <p className="text-sm text-ink-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="text-sm text-ink">
        Don&apos;t see the proof email? Check your spam folder, or find the
        proof on{" "}
        <LocalizedClientLink
          href={`/order/${orderId}`}
          className="rounded-soft py-2.5 font-semibold text-brand-600 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
        >
          your order page
        </LocalizedClientLink>
        .
      </p>
    </section>
  )
}
