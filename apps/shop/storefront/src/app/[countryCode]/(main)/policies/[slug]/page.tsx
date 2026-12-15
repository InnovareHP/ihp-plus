import { Heading, Text } from "@medusajs/ui"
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
    <div className="content-container max-w-2xl w-full py-16 flex flex-col gap-y-8">
      <div className="flex flex-col gap-y-2">
        <Heading level="h1" className="text-3xl-regular text-ui-fg-base">
          {policy.title}
        </Heading>
        <Text className="txt-medium text-ui-fg-subtle">
          {policy.summary} Last updated {POLICY_FACTS.updated}.
        </Text>
      </div>
      {policy.sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-y-3">
          <Heading level="h2" className="text-xl-semi text-ui-fg-base">
            {section.heading}
          </Heading>
          {section.paragraphs.map((paragraph) => (
            <Text key={paragraph} className="txt-medium text-ui-fg-base">
              {paragraph}
            </Text>
          ))}
        </section>
      ))}
      <nav
        aria-label="Other policies"
        className="flex flex-wrap gap-x-6 gap-y-2 border-t border-ui-border-base pt-6"
      >
        {POLICIES.filter((p) => p.slug !== policy.slug).map((p) => (
          <LocalizedClientLink
            key={p.slug}
            href={`/policies/${p.slug}`}
            className="txt-medium text-ui-fg-interactive hover:text-ui-fg-interactive-hover underline"
          >
            {p.title}
          </LocalizedClientLink>
        ))}
      </nav>
    </div>
  )
}
