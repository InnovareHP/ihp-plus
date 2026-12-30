"use client"

import { Text } from "@medusajs/ui"
import { updateLineItem } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import { getQuantityLimits } from "@lib/util/ihp-pricing"
import ChangeDesign from "@modules/cart/components/change-design"
import { cartRow } from "@modules/cart/components/item/columns"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemDesign from "@modules/common/components/line-item-design"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import Thumbnail from "@modules/products/components/thumbnail"
import { useState } from "react"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  currencyCode: string
  designFee?: number | null
}

const Item = ({ item, currencyCode, designFee }: ItemProps) => {
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState(String(item.quantity))
  const { min, max } = getQuantityLimits(item.product)
  // The design-service fee has no product page and is always one per design.
  const isFee = !!item.metadata?.design_fee_for

  const commitQuantity = async () => {
    const quantity = Math.floor(Number(draft))
    if (updating) return
    if (quantity === item.quantity) {
      setError(null)
      return
    }
    if (!quantity || quantity < min || quantity > max) {
      setError(
        `Enter a quantity from ${min.toLocaleString(
          "en-US"
        )} to ${max.toLocaleString("en-US")}.`
      )
      return
    }

    setError(null)
    setUpdating(true)
    try {
      await updateLineItem({ lineId: item.id, quantity })
    } catch {
      // Next hides server action messages in production, so the shopper gets a plain one.
      setError("We couldn't update the quantity. Try again.")
      setDraft(String(item.quantity))
    } finally {
      setUpdating(false)
    }
  }

  return (
    <li className={cartRow} data-testid="product-row">
      <LocalizedClientLink
        href={
          item.product_handle ? `/products/${item.product_handle}` : "/cart"
        }
        aria-label={item.product_title ?? item.title}
        className="block h-16 w-16 overflow-hidden rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
      >
        <Thumbnail
          thumbnail={item.thumbnail}
          images={item.variant?.product?.images}
          size="square"
        />
      </LocalizedClientLink>

      <div className="col-span-2 min-w-0 medium:col-span-1">
        <Text
          className="text-base font-semibold text-ink"
          data-testid="product-title"
        >
          {item.product_title ?? item.title}
        </Text>
        {!isFee && (
          <LineItemOptions
            variant={item.variant}
            data-testid="product-variant"
          />
        )}
        <LineItemDesign metadata={item.metadata} />
        {!isFee && (
          <ChangeDesign
            item={item}
            currencyCode={currencyCode}
            designFee={designFee}
          />
        )}
      </div>

      <div className="col-span-2 min-w-0 medium:col-span-1">
        {isFee ? (
          <p className="text-sm text-ink">
            <span className="medium:sr-only">Quantity </span>1
          </p>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <DeleteButton
                id={item.id}
                onError={setError}
                data-testid="product-delete-button"
              />
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                className="h-11 w-24 rounded-base border border-ink bg-white px-2 text-center text-sm font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 aria-[invalid=true]:border-rose-600"
                value={draft}
                onChange={(event) =>
                  setDraft(event.target.value.replace(/\D/g, ""))
                }
                onBlur={commitQuantity}
                onKeyDown={(event) => event.key === "Enter" && commitQuantity()}
                readOnly={updating}
                aria-label={`Quantity for ${item.product_title}`}
                aria-invalid={!!error}
                aria-describedby={`qty-help-${item.id}${
                  error ? ` qty-error-${item.id}` : ""
                }`}
                data-testid="product-select-button"
              />
              {updating && <Spinner />}
            </div>
            <p
              id={`qty-help-${item.id}`}
              className="pt-1 text-xs text-ink-muted"
            >
              Minimum order {min.toLocaleString("en-US")}
            </p>
            {error && (
              <p
                id={`qty-error-${item.id}`}
                role="alert"
                className="pt-1 text-xs text-rose-700"
                data-testid="product-error-message"
              >
                {error}
              </p>
            )}
          </>
        )}
      </div>

      {/* One stacked block on narrow screens, two columns of the row on wide ones. */}
      <div className="flex flex-col items-end medium:contents">
        <div className="flex items-end gap-x-1 text-sm text-ink-muted">
          <LineItemUnitPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
          <span className="medium:sr-only">each</span>
        </div>
        <div>
          <span className="sr-only">Total</span>
          <LineItemPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </div>
      </div>
    </li>
  )
}

export default Item
