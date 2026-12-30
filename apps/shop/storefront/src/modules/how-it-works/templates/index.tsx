import BulkCta from "@modules/common/components/bulk-cta"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import HowItWorksHero from "@modules/how-it-works/components/hero"
import StepRow, {
  type StepRowProps,
} from "@modules/how-it-works/components/step-row"

// The padding grows the tap area without moving the sentence around it.
const inlineLink =
  "py-2.5 rounded-soft font-semibold text-brand-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"

const STEPS: Omit<StepRowProps, "number">[] = [
  {
    title: "Pick a product.",
    body: "Choose your product and quantity. Your total updates as you go, so you know the cost before you check out.",
    points: [
      "Choose size, paper or color options.",
      "Each product shows its smallest order. The more you order, the less you pay per piece.",
      <>
        Need a very large run?{" "}
        <LocalizedClientLink href="/quote" className={inlineLink}>
          Talk to our team
        </LocalizedClientLink>{" "}
        for bulk pricing.
      </>,
    ],
    image: {
      src: "/catalog/rubber-coaster.webp",
      alt: "A stack of branded rubber coasters",
    },
  },
  {
    title: "Add your artwork.",
    body: "Bring your own design or let us make it, then pay securely online.",
    points: [
      "Not sure about your file? Send it and we'll check.",
      "Low-res logo? We'll quote the fix first.",
      "Pay securely in a few clicks.",
    ],
    image: {
      src: "/catalog/postcard.webp",
      alt: "A holiday postcard, front and back",
    },
    imageFirst: true,
  },
  {
    title: "Approve your proof.",
    body: "We email you a free digital proof so you can see exactly what will print.",
    points: [
      "Approve or ask for changes in one reply.",
      "Change your order any time before you approve.",
      "Nothing prints until you say yes.",
    ],
    image: {
      src: "/catalog/envelope.webp",
      alt: "Branded envelopes, front and back",
    },
  },
  {
    title: "We print. We ship.",
    body: "Once you approve, your order goes into production and on its way to you.",
    points: [
      "We email you a tracking link as soon as it ships.",
      <>
        Follow it any time on{" "}
        <LocalizedClientLink href="/track-order" className={inlineLink}>
          Track your order
        </LocalizedClientLink>
        .
      </>,
    ],
    image: {
      src: "/catalog/laptop-sleeves.webp",
      alt: "Branded laptop sleeves",
    },
    imageFirst: true,
  },
]

export default function HowItWorksTemplate() {
  return (
    <>
      <HowItWorksHero />
      <ol className="shop-container mt-16 flex flex-col gap-y-20 small:mt-[122px] small:gap-y-[100px]">
        {STEPS.map((step, index) => (
          <StepRow key={step.title} number={index + 1} {...step} />
        ))}
      </ol>
      <div className="pt-10 small:pt-[94px]">
        <BulkCta />
      </div>
    </>
  )
}
