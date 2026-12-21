import CtaBanner from "@modules/common/components/cta-banner"

export default function BulkCta() {
  return (
    <CtaBanner
      id="bulk-cta-heading"
      heading="Thinking in thousands?"
      body="Tell us what you need. We'll put together pricing, packaging and timelines for you."
      href="/quote"
      label="Let's talk numbers"
    />
  )
}
