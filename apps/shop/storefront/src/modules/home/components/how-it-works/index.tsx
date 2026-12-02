const STEPS = [
  "Choose a product and quantity.",
  "Upload your design, share a link, or ask our team to design it.",
  "Approve the proof we send you.",
  "We print and ship it to you.",
]

export default function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="bg-ui-bg-subtle border-y border-ui-border-base"
    >
      <div className="content-container py-12">
        <h2 id="how-it-works-heading" className="text-2xl-semi mb-6">
          How it works
        </h2>
        <ol className="grid grid-cols-1 small:grid-cols-2 medium:grid-cols-4 gap-6">
          {STEPS.map((step, index) => (
            <li key={step} className="flex gap-x-3">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ui-fg-interactive text-ui-fg-on-color text-small-plus"
              >
                {index + 1}
              </span>
              <span className="text-base-regular">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
