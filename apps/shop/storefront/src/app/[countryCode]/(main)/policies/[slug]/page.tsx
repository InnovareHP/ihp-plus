import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { POLICIES, POLICY_FACTS, policyBySlug } from "@modules/policies/content"
import { Metadata } from "next"
import { notFound } from "next/navigation"

type Props = {
  params: Promise<{ countryCode: string; slug: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params
  const policy = policyBySlug(slug)
  if (!policy) notFound()
  return {
    title: `${policy.title} | ${POLICY_FACTS.shopName}`,
    description: policy.summary,
  }
}

export default async function PolicyPage(props: Props) {
  const { slug } = await props.params
  const policy = policyBySlug(slug)
  if (!policy) notFound()

  return (
    <div className="shop-container flex w-full max-w-[768px] flex-col gap-y-10 pb-16 pt-12 small:pt-16">
      <div className="flex flex-col gap-y-3">
        <h1 className="shop-display break-words text-[40px] text-ink small:text-[56px]">
          {policy.title}
        </h1>
        <p className="text-base leading-7 text-ink-muted">
          {policy.summary} Last updated {POLICY_FACTS.updated}.
        </p>
      </div>
      {policy.sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-y-3">
          <h2 className="text-xl font-semibold leading-[23px] text-ink">
            {section.heading}
          </h2>
          {section.paragraphs.map((paragraph) => (
            <p
              key={paragraph}
              className="break-words text-base leading-7 text-ink"
            >
              {paragraph}
            </p>
          ))}
        </section>
      ))}
      <nav
        aria-label="Other policies"
        className="flex flex-wrap gap-x-6 gap-y-1 border-t-2 border-[#d9d9d9] pt-6"
      >
        {POLICIES.filter((p) => p.slug !== policy.slug).map((p) => (
          <LocalizedClientLink
            key={p.slug}
            href={`/policies/${p.slug}`}
            className="inline-flex min-h-[44px] items-center rounded-soft text-base text-brand-600 underline underline-offset-4 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            {p.title}
          </LocalizedClientLink>
        ))}
      </nav>
    </div>
  )
}
