import QuoteForm from "@modules/quote/components/quote-form"
import { Heading, Text } from "@medusajs/ui"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Get a quote",
  description:
    "Price a bulk order or a custom size, paper or finish. We reply within one business day.",
}

type Props = {
  searchParams: Promise<{ product?: string; quantity?: string }>
}

export default async function QuotePage(props: Props) {
  const { product, quantity } = await props.searchParams

  return (
    <div className="content-container max-w-lg w-full py-16 flex flex-col gap-y-6">
      <div className="flex flex-col gap-y-2">
        <Heading level="h1" className="text-3xl-regular text-ui-fg-base">
          Get a quote
        </Heading>
        <Text className="txt-medium text-ui-fg-subtle">
          For large runs, custom sizes, special papers or anything not in the
          shop. We reply within one business day.
        </Text>
      </div>
      <QuoteForm
        product={product?.slice(0, 160)}
        quantity={quantity?.slice(0, 40)}
      />
    </div>
  )
}
