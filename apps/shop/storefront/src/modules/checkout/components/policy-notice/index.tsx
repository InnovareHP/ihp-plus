import LocalizedClientLink from "@modules/common/components/localized-client-link"

const PolicyLink = ({ slug, children }: { slug: string; children: string }) => (
  <LocalizedClientLink
    href={`/policies/${slug}`}
    className="rounded-base text-brand-600 underline underline-offset-4 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
    target="_blank"
    rel="noopener noreferrer"
  >
    {children}
  </LocalizedClientLink>
)

/** What a shopper agrees to, shown beside every button that places an order. */
export default function PolicyNotice() {
  return (
    <p className="text-sm text-ink-muted">
      By placing your order, you agree to our{" "}
      <PolicyLink slug="ordering">Ordering policy</PolicyLink>,{" "}
      <PolicyLink slug="terms">Terms of sale</PolicyLink> and{" "}
      <PolicyLink slug="returns">Refunds and reprints policy</PolicyLink>. You
      also acknowledge our{" "}
      <PolicyLink slug="privacy">Privacy policy</PolicyLink>.
    </p>
  )
}
