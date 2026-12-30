import { HttpTypes } from "@medusajs/types"
import LineItemDesign from "@modules/common/components/line-item-design"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

export interface PreviewItemProps {
  item: HttpTypes.StoreCartLineItem
  currencyCode: string
}

/** A cart line in the checkout summary, which is too narrow for the cart page's table row. */
export default function PreviewItem({ item, currencyCode }: PreviewItemProps) {
  // The design-service fee has no product page or options.
  const isFee = !!item.metadata?.design_fee_for

  return (
    <li
      className="flex gap-x-4 border-b border-[#d9d9d9] pb-5"
      data-testid="product-row"
    >
      <LocalizedClientLink
        href={
          item.product_handle ? `/products/${item.product_handle}` : "/cart"
        }
        aria-label={item.product_title ?? item.title}
        className="h-16 w-16 shrink-0 overflow-hidden rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
      >
        <Thumbnail
          thumbnail={item.thumbnail}
          images={item.variant?.product?.images}
          size="square"
        />
      </LocalizedClientLink>
      <div className="flex min-w-0 flex-1 flex-col gap-y-1">
        <div className="flex flex-wrap items-start justify-between gap-x-3">
          <p
            className="text-base font-semibold text-ink"
            data-testid="product-title"
          >
            {item.product_title ?? item.title}
          </p>
          <LineItemPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </div>
        <div className="flex items-center gap-x-1 text-sm text-ink-muted">
          <span>{item.quantity.toLocaleString("en-US")} ×</span>
          <LineItemUnitPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </div>
        {!isFee && (
          <LineItemOptions
            variant={item.variant}
            data-testid="product-variant"
          />
        )}
        <LineItemDesign metadata={item.metadata} />
      </div>
    </li>
  )
}
