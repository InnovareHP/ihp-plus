"use client"

import Back from "@modules/common/icons/back"
import FastDelivery from "@modules/common/icons/fast-delivery"
import Refresh from "@modules/common/icons/refresh"

import { getIhpPricing, getQuantityLimits } from "@lib/util/ihp-pricing"
import Accordion from "./accordion"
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

  return (
    <div className="w-full">
      <Accordion type="multiple">
        {tabs.map((tab, i) => (
          <Accordion.Item
            key={i}
            title={tab.label}
            headingSize="medium"
            value={tab.label}
          >
            {tab.component}
          </Accordion.Item>
        ))}
      </Accordion>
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
    <dl className="text-small-regular py-8 flex flex-col gap-y-4">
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
    <div className="text-small-regular py-8">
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
            <span className="font-semibold">Custom prints are made to order</span>
            <p className="max-w-sm">
              Because each order is printed to your artwork, we can&apos;t
              accept change-of-mind returns. Check your proof carefully
              before approving it.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductTabs
