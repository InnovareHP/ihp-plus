import FaqSection, {
  type FaqItem,
} from "@modules/common/components/faq-section"

const QUESTIONS: FaqItem[] = [
  {
    q: "I only have a rough idea. Can you still help?",
    a: "Yes. A logo and a few words are enough to start.",
  },
  {
    q: "Who will work on my design?",
    a: "A designer from the IHP+ creative team, from brief to final proof.",
  },
  {
    q: "How do I share my brief?",
    a: "It's on the product page. Choose \u201cHave us design it\u201d and the brief form will appear. Fill it out before you check out.",
  },
  {
    q: "I have a design that's almost done. Can you finish it?",
    a: "Yes. Send it and we'll make it print-ready.",
  },
  {
    q: "How much does the design service cost?",
    a: "It depends on the product. You'll see the design rate on each product page before checkout.",
  },
  {
    q: "How long does the design take?",
    a: "It depends on the product. We'll share a timeline once we have your brief.",
  },
  {
    q: "How many revisions do I get?",
    a: "Revisions are included. If you need more, we'll quote them first.",
  },
  {
    q: "What if I don't like the first design?",
    a: "Tell us what to change and we'll revise it before anything prints.",
  },
  {
    q: "Can I give feedback directly to the designer?",
    a: "Yes. Reply to your proof email and your designer will update it.",
  },
  {
    q: "Can you follow our brand guidelines?",
    a: "Yes. Share your brand guide and we'll design within it.",
  },
  {
    q: "Can you design more than one product for me?",
    a: "Yes. Choose \u201cHave us design it\u201d for each, and we'll keep the look consistent.",
  },
]

export default function DesignFaq() {
  return (
    <FaqSection
      id="design-faq-heading"
      heading="Let's talk design"
      items={QUESTIONS}
    />
  )
}
