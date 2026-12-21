"use client"

import Back from "@modules/common/icons/back"
import FastDelivery from "@modules/common/icons/fast-delivery"
import Refresh from "@modules/common/icons/refresh"

import { getIhpPricing, getQuantityLimits } from "@lib/util/ihp-pricing"
import { HttpTypes } from "@medusajs/types"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

const ProductTabs = ({ product }: ProductTabsProps) => {
  const tabs = [
    {
      label: "Product details",
      component: <ProductInfoTab product={product} />,
    },
    {
      label: "Printing and returns",
      component: <ShippingInfoTab />,
    },
  ]

  // Native details keeps each panel usable without JavaScript and names its toggle by the title.
  return (
    <div className="w-full">
      {tabs.map((tab) => (
        <details key={tab.label} className="group border-b border-[#d9d9d9]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-x-4 rounded-soft py-3 text-xl font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 [&::-webkit-details-marker]:hidden">
            {tab.label}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/shop/icon-plus.svg"
              alt=""
              width={17}
              height={17}
              className="shrink-0 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
            />
          </summary>
          {tab.component}
        </details>
      ))}
    </div>
  )
}

const ProductInfoTab = ({ product }: ProductTabsProps) => {
  const { min } = getQuantityLimits(product)
  const bands = getIhpPricing(product)?.tiers ?? []
  const details = [
    { label: "Category", value: product.categories?.[0]?.name },
    {
      label: "Options",
      value: (product.options ?? [])
        .filter((option) => (option.values?.length ?? 0) > 1)
        .map(
          (option) =>
            `${option.title}: ${(option.values ?? [])
              .map((v) => v.value)
              .join(", ")}`
        )
        .join("; "),
    },
    { label: "Minimum order", value: min.toLocaleString("en-US") },
    {
      label: "Quantity bands",
      value: bands
        .map(
          (band) =>
            `${band.min.toLocaleString("en-US")}–${band.max.toLocaleString(
              "en-US"
            )}`
        )
        .join(", "),
    },
  ].filter((detail) => detail.value)

  return (
    <dl className="flex flex-col gap-y-4 pb-6 pt-2 text-sm text-ink">
      {details.map((detail) => (
        <div key={detail.label}>
          <dt className="font-semibold">{detail.label}</dt>
          <dd>{detail.value}</dd>
        </div>
      ))}
    </dl>
  )
}

const ShippingInfoTab = () => {
  return (
    <div className="pb-6 pt-2 text-sm text-ink">
      <div className="grid grid-cols-1 gap-y-8">
        <div className="flex items-start gap-x-2">
          <FastDelivery />
          <div>
            <span className="font-semibold">Made to order</span>
            <p className="max-w-sm">
              Every order is printed for you. We send a proof first, and
              production starts once you approve it; turnaround is counted from
              that approval.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-2">
          <Refresh />
          <div>
            <span className="font-semibold">Refunds and reprints</span>
            <p className="max-w-sm">
              If we made a mistake &ndash; a print fault or something that
              doesn&apos;t match your approved proof &ndash; choose a free
              reprint or a refund for affected items.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-2">
          <Back />
          <div>
            <span className="font-semibold">
              Custom prints are made to order
            </span>
            <p className="max-w-sm">
              Because each order is printed to your artwork, we can&apos;t
              accept change-of-mind returns. Check your proof carefully before
              approving it.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductTabs
