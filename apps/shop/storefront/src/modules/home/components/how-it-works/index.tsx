import LocalizedClientLink from "@modules/common/components/localized-client-link"

const STEPS = [
  { title: "Pick a product", body: "Choose what to print and how many." },
  {
    title: "Add your design",
    body: "Upload it, share a link, or ask our team to design it.",
  },
  { title: "Approve the proof", body: "Nothing prints until you say yes." },
  {
    title: "We print and ship",
    body: "Delivered to your door, rush if needed.",
  },
]

export default function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="bg-brand-800">
      <div className="content-container py-14 flex flex-col gap-8">
        <h2
          id="how-it-works-heading"
          className="text-2xl-semi text-white scroll-mt-24"
        >
          How it works
        </h2>
        <ol className="grid grid-cols-1 small:grid-cols-2 medium:grid-cols-4 gap-6">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="flex flex-col gap-y-2 rounded-large bg-white/10 p-5"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-300 text-brand-800 text-base-semi"
              >
                {index + 1}
              </span>
              <span className="text-base-semi text-white">{step.title}</span>
              <span className="text-small-regular text-brand-100">
                {step.body}
              </span>
            </li>
          ))}
        </ol>
        <LocalizedClientLink
          href="/store"
          className="self-start inline-flex items-center min-h-[44px] px-6 rounded-rounded bg-white text-brand-800 text-base-semi hover:bg-brand-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-800"
        >
          Start an order
        </LocalizedClientLink>
      </div>
    </section>
  )
}
