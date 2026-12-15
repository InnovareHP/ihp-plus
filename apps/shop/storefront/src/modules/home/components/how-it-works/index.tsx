import { ArrowRight } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const STEPS = [
  { title: "Pick a product", body: "Choose what to print and how many." },
  {
    title: "Add your design",
    body: "Upload it, share a link, or ask our team to design it.",
  },
  {
    title: "Approve the proof",
    body: "Check the proof we send you before anything prints.",
    // The proof is the shop's promise, so it wears the hero business card's ink and print colors.
    promise: true,
  },
  {
    title: "We print and ship",
    body: "Delivered to your door, rush if needed.",
  },
]

export default function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="py-12">
      {/* Same width, radius and gradient family as the hero so the page opens and closes alike. */}
      <div className="mx-auto max-w-[1250px] overflow-hidden rounded-large bg-[radial-gradient(ellipse_at_12%_15%,#c0f5eb,transparent_45%),linear-gradient(115deg,#f8faff,#dce7ff)] px-6 py-10 small:px-12 small:py-14">
        <p className="text-[11px] font-bold tracking-[1.6px] text-brand-600">
          HOW IT WORKS
        </p>
        <h2
          id="how-it-works-heading"
          className="mt-3 max-w-3xl scroll-mt-24 text-3xl font-bold leading-tight tracking-tight text-brand-800 small:text-[2.5rem]"
        >
          Nothing prints{" "}
          <em className="font-[Georgia,serif] font-normal italic text-brand-600">
            until you say yes.
          </em>
        </h2>

        <ol className="mt-10 grid grid-cols-1 gap-3 xsmall:grid-cols-2 xsmall:gap-4 medium:grid-cols-4">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className={[
                "flex items-baseline gap-x-4 rounded-large p-4 xsmall:flex-col xsmall:gap-y-2 xsmall:p-6",
                step.promise ? "bg-[#163eb6]" : "bg-white",
              ].join(" ")}
            >
              <span
                aria-hidden="true"
                className={[
                  "w-6 shrink-0 font-[Georgia,serif] text-3xl italic leading-none xsmall:w-auto xsmall:text-[2.5rem]",
                  step.promise ? "text-[#b6ffdf]" : "text-brand-600",
                ].join(" ")}
              >
                {index + 1}
              </span>
              <div className="flex flex-col gap-y-1">
                <h3
                  className={[
                    "text-base-semi",
                    step.promise ? "text-[#b6ffdf]" : "text-brand-800",
                  ].join(" ")}
                >
                  {step.title}
                </h3>
                <p
                  className={[
                    "text-small-regular",
                    step.promise ? "text-white" : "text-ui-fg-subtle",
                  ].join(" ")}
                >
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <LocalizedClientLink
            href="/store"
            className="inline-flex min-h-[44px] items-center gap-x-2 rounded-rounded bg-brand-600 px-6 text-base-semi text-white transition-colors hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            Start an order
            <ArrowRight aria-hidden="true" />
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/quote"
            className="inline-flex min-h-[44px] items-center rounded-rounded text-base-semi text-brand-600 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            Need something custom? Get a quote
          </LocalizedClientLink>
        </div>
      </div>
    </section>
  )
}
