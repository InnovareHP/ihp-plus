"use client"

import { trackShop } from "@lib/data/analytics"
import { addToCart } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@medusajs/ui"
import Divider from "@modules/common/components/divider"
import ErrorMessage from "@modules/checkout/components/error-message"
import { getPriceQuote, getQuantityLimits } from "@lib/util/ihp-pricing"
import { convertToLocale } from "@lib/util/money"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import { isEqual } from "lodash"
import { useParams, usePathname, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import ProductPrice from "../product-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import DeliveryInfo from "./delivery-info"
import type { ShopSettings } from "@lib/data/shop-settings"
import DesignPicker from "./design-picker"
import {
  DesignDraft,
  designBlocker,
  designOf,
  emptyDesign,
} from "@lib/util/design"
import MobileActions from "./mobile-actions"
import { useRouter } from "next/navigation"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
  designFee?: number | null
  shipping?: ShopSettings["shipping"] | null
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt: any) => {
    acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

export default function ProductActions({
  product,
  region,
  disabled,
  designFee,
  shipping,
}: ProductActionsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [options, setOptions] = useState<Record<string, string | undefined>>({})
  const [isAdding, setIsAdding] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const limits = getQuantityLimits(product)
  const minQuantity = limits.min
  // Kept as typed text so the field can be empty mid-edit; parsed and clamped where used.
  const [quantityInput, setQuantityInput] = useState(String(minQuantity))
  const [quantityNote, setQuantityNote] = useState<string | null>(null)
  const [design, setDesign] = useState<DesignDraft>(emptyDesign)
  const designMissing = designBlocker(design)
  const countryCode = useParams().countryCode as string

  // Product pages are prerendered, so a view is reported from the browser once per product.
  useEffect(() => {
    if (!disabled) trackShop("shop.product.viewed", { product_id: product.id })
  }, [product.id, disabled])

  // If there is only 1 variant, preselect the options
  useEffect(() => {
    if (product.variants?.length === 1) {
      const variantOptions = optionsAsKeymap(product.variants[0].options)
      setOptions(variantOptions ?? {})
    }
  }, [product.variants])

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  // update the options when a variant is selected
  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  //check if the selected options produce a valid variant
  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    const value = isValidVariant ? selectedVariant?.id : null

    if (params.get("v_id") === value) {
      return
    }

    if (value) {
      params.set("v_id", value)
    } else {
      params.delete("v_id")
    }

    router.replace(pathname + "?" + params.toString())
  }, [selectedVariant, isValidVariant])

  // check if the selected variant is in stock
  const inStock = useMemo(() => {
    // If we don't manage inventory, we can always add to cart
    if (selectedVariant && !selectedVariant.manage_inventory) {
      return true
    }

    // If we allow back orders on the variant, we can add to cart
    if (selectedVariant?.allow_backorder) {
      return true
    }

    // Stock below the minimum order cannot fill a single order.
    if (
      selectedVariant?.manage_inventory &&
      (selectedVariant?.inventory_quantity || 0) >= minQuantity
    ) {
      return true
    }

    // Otherwise, we can't add to cart
    return false
  }, [selectedVariant, minQuantity])

  // Stock caps the quantity only when it is tracked and back orders are off.
  const maxQuantity =
    selectedVariant?.manage_inventory && !selectedVariant.allow_backorder
      ? Math.max(
          Math.min(selectedVariant.inventory_quantity ?? 0, limits.max),
          minQuantity
        )
      : limits.max
  const typedQuantity = Math.floor(Number(quantityInput))
  const clampedQuantity = Math.max(
    Math.min(typedQuantity || minQuantity, maxQuantity),
    minQuantity
  )

  const setQuantity = (value: number) => {
    setQuantityNote(null)
    setQuantityInput(String(value))
  }

  const commitQuantity = () => {
    if (quantityInput !== "" && typedQuantity !== clampedQuantity) {
      setQuantityNote(
        typedQuantity < minQuantity
          ? `Changed to the minimum order of ${minQuantity.toLocaleString(
              "en-US"
            )}.`
          : `Changed to the most you can order, ${maxQuantity.toLocaleString(
              "en-US"
            )}.`
      )
    }
    setQuantityInput(String(clampedQuantity))
  }

  const optionValues = Object.fromEntries(
    (product.options ?? []).map((option) => [
      option.title ?? "",
      options[option.id],
    ])
  )
  const quote = getPriceQuote({
    product,
    variant: selectedVariant,
    quantity: clampedQuantity,
    optionValues,
    currencyCode: region.currency_code,
  })
  const missingOptions = (product.options ?? [])
    .filter((option) => !options[option.id])
    .map((option) => option.title?.toLowerCase())
  const actionLabel = !isValidVariant
    ? missingOptions.length
      ? `Choose ${missingOptions.join(" and ")}`
      : "Choose another combination"
    : !quote
      ? "Not available in your region"
      : !inStock
        ? "Out of stock"
        : (designMissing ?? "Add to cart")

  const actionsRef = useRef<HTMLDivElement>(null)

  const inView = useIntersection(actionsRef, "0px")

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return null

    setIsAdding(true)
    setAddError(null)

    try {
      await addToCart({
        variantId: selectedVariant.id,
        quantity: clampedQuantity,
        countryCode,
        metadata: { design: designOf(design) },
      })
    } catch {
      // Next hides server action messages in production, so the shopper gets a plain one.
      setAddError(
        "We couldn't add this to your cart. Check the quantity and try again."
      )
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-y-4" ref={actionsRef}>
        {(product.variants?.length ?? 0) > 1 && (
          <div className="flex flex-col gap-y-4">
            {(product.options || []).map((option) => {
              return (
                <div key={option.id}>
                  <OptionSelect
                    option={option}
                    current={options[option.id]}
                    updateOption={setOptionValue}
                    title={option.title ?? ""}
                    data-testid="product-options"
                    disabled={!!disabled || isAdding}
                  />
                </div>
              )
            })}
          </div>
        )}

        <ProductPrice quote={quote} isFrom={!selectedVariant} />

        <div className="flex items-center justify-between">
          <span
            className="text-small-regular text-ui-fg-base"
            id="quantity-label"
          >
            Quantity
          </span>
          <div
            className="flex items-center border border-ui-border-base rounded-md"
            role="group"
            aria-labelledby="quantity-label"
          >
            <button
              type="button"
              className="h-10 w-10 text-ui-fg-base disabled:text-ui-fg-disabled"
              onClick={() =>
                setQuantity(Math.max(clampedQuantity - 1, minQuantity))
              }
              disabled={clampedQuantity <= minQuantity || isAdding}
              aria-label="Decrease quantity"
            >
              −
            </button>
            {/* Print runs are in the hundreds, so the amount is typed as well as stepped. */}
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              className="w-20 h-10 text-center bg-transparent"
              value={quantityInput}
              onChange={(event) => {
                setQuantityNote(null)
                setQuantityInput(event.target.value.replace(/\D/g, ""))
              }}
              onBlur={commitQuantity}
              onKeyDown={(event) => event.key === "Enter" && commitQuantity()}
              aria-labelledby="quantity-label"
              aria-describedby="quantity-help"
              data-testid="product-quantity"
            />
            <button
              type="button"
              className="h-10 w-10 text-ui-fg-base disabled:text-ui-fg-disabled"
              onClick={() =>
                setQuantity(Math.min(clampedQuantity + 1, maxQuantity))
              }
              disabled={clampedQuantity >= maxQuantity || isAdding}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>
        <p
          id="quantity-help"
          className="text-small-regular text-ui-fg-subtle"
          aria-live="polite"
        >
          Minimum order {minQuantity.toLocaleString("en-US")}
          {Number(selectedVariant?.weight) > 0 && (
            <span className="block">
              Estimated weight:{" "}
              {Number(selectedVariant?.weight).toLocaleString("en-US", {
                maximumFractionDigits: 2,
              })}{" "}
              g each,{" "}
              {(
                (Number(selectedVariant?.weight) * clampedQuantity) /
                1000
              ).toLocaleString("en-US", { maximumFractionDigits: 2 })}{" "}
              kg total
            </span>
          )}
          {quantityNote && <span className="block">{quantityNote}</span>}
        </p>
        <LocalizedClientLink
          href={`/quote?product=${encodeURIComponent(product.title ?? "")}`}
          className="text-small-regular underline text-ui-fg-interactive"
        >
          Need more than {maxQuantity.toLocaleString("en-US")} or a custom size?
          Get a quote
        </LocalizedClientLink>

        <Divider />
        <DesignPicker
          value={design}
          onChange={setDesign}
          disabled={!!disabled || isAdding}
          designFee={
            designFee == null
              ? null
              : convertToLocale({
                  amount: designFee,
                  currency_code: region.currency_code,
                })
          }
        />

        <Button
          onClick={handleAddToCart}
          disabled={
            !!designMissing ||
            !inStock ||
            !selectedVariant ||
            !quote ||
            !!disabled ||
            isAdding ||
            !isValidVariant
          }
          variant="primary"
          className="w-full h-10"
          isLoading={isAdding}
          data-testid="add-product-button"
        >
          {actionLabel}
        </Button>
        <ErrorMessage error={addError} data-testid="add-to-cart-error" />
        <DeliveryInfo currencyCode={region.currency_code} shipping={shipping} />
        <p className="text-small-regular text-ui-fg-subtle">
          You approve a proof before we print. If we make a mistake, choose a
          free reprint or a refund for affected items.
        </p>
        <MobileActions
          product={product}
          variant={selectedVariant}
          options={options}
          updateOptions={setOptionValue}
          inStock={inStock}
          quote={quote}
          actionLabel={actionLabel}
          designMissing={!!designMissing}
          handleAddToCart={handleAddToCart}
          isAdding={isAdding}
          show={!inView}
          optionsDisabled={!!disabled || isAdding}
        />
      </div>
    </>
  )
}
