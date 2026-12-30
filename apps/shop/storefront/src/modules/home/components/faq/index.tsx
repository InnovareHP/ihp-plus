import FaqSection, {
  type FaqItem,
} from "@modules/common/components/faq-section"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const QUESTIONS: FaqItem[] = [
  {
    q: "What’s the minimum order?",
    a: (
      <>
        It depends on the product. Each product page shows its smallest order
        and the exact price for every quantity before you check out. Need a very
        large run?{" "}
        <LocalizedClientLink
          href="/quote"
          className="font-semibold text-brand-600 underline"
        >
          Talk to our team for bulk pricing.
        </LocalizedClientLink>
      </>
    ),
  },
  {
    q: "What file types can I upload?",
    a: "PDF, AI, EPS, SVG or PNG, or a Canva, Google Drive or OneDrive link. High-resolution files print sharpest. Not sure? Send it and we'll check.",
  },
  {
    q: "Is there a setup or proofing fee?",
    a: "No. Setup and your digital proof are free on every order, and nothing prints until you approve it.",
  },
  {
    q: "What if my logo is low resolution?",
    a: "We'll let you know before anything prints. If it needs to be recreated, we'll quote the cost first, and you only pay if you approve it.",
  },
  {
    q: "Can your team design it for me?",
    a: "Yes. Choose \u201cHave us design it\u201d on the product page and check out. Our creative team will reach out for your logo and ideas, then send a proof for your approval.",
  },
  {
    q: "How long does production take?",
    a: "Production starts as soon as you approve your proof. We'll confirm your timeline in your proof email, and shipping time is added on top.",
  },
  {
    q: "Can I change my order after checkout?",
    a: "Yes, any time before you approve your proof. Just reply to your proof email or contact our team. Once your order is in production, changes may no longer be possible.",
  },
  {
    q: "How do I track my order?",
    a: "We'll email you a tracking link as soon as your order ships, so you can follow it all the way to your door.",
  },
]

export default function Faq() {
  return (
    <FaqSection
      id="faq-heading"
      heading="Before we hit print"
      items={QUESTIONS}
      lead="Can't find what you need?"
    />
  )
}
