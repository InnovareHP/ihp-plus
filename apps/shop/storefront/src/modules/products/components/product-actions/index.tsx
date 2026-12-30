"use client"

import { trackShop } from "@lib/data/analytics"
import { addToCart } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import {
  getIhpPricing,
  getPriceQuote,
  getQuantityLimits,
} from "@lib/util/ihp-pricing"
import { onlyChoices } from "@lib/util/only-choices"
import { getQuantityChoices } from "@lib/util/quantity-choices"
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
import {
  clearProductDraft,
  readProductDraft,
  saveProductDraft,
} from "@lib/util/product-draft"
import MobileActions from "./mobile-actions"
import OrderSummary from "./order-summary"
import QuantitySelect from "./quantity-select"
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

  const [options, setOptions] = useState<Record<string, string | undefined>>(
    () => onlyChoices(product.variants)
  )
  const [isAdding, setIsAdding] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const limits = getQuantityLimits(product)
  const minQuantity = limits.min
  const [quantity, setQuantity] = useState(minQuantity)
  const [design, setDesign] = useState<DesignDraft>(emptyDesign)
  const [restored, setRestored] = useState(false)
  const designMissing = designBlocker(design)
  const countryCode = useParams().countryCode as string

  // Product pages are prerendered, so a view is reported from the browser once per product.
  useEffect(() => {
    if (!disabled) trackShop("shop.product.viewed", { product_id: product.id })
  }, [product.id, disabled])

  // Reads the link and the tab's storage, which the server render cannot see, so a refresh keeps every choice.
  useEffect(() => {
    if (disabled) return
    const draft = readProductDraft(product, searchParams.get("v_id"))
    setOptions((prev) => ({ ...prev, ...draft.options }))
    if (draft.quantity) setQuantity(draft.quantity)
    if (draft.design) setDesign(draft.design)
    setRestored(true)
  }, [product.id, disabled])

  // Writes the choices back to the tab's storage.
  useEffect(() => {
    if (restored) saveProductDraft(product.id, { options, quantity, design })
  }, [restored, product.id, options, quantity, design])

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
    // Until the link's variant is read back, this would erase it.
    if (!restored) return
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

    router.replace(pathname + "?" + params.toString(), { scroll: false })
  }, [selectedVariant, isValidVariant, restored])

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
  const clampedQuantity = Math.max(Math.min(quantity, maxQuantity), minQuantity)
  const quantityChoices = getQuantityChoices({
    min: minQuantity,
    max: maxQuantity,
    bandStarts: getIhpPricing(product)?.tiers.map((tier) => tier.min),
    current: clampedQuantity,
  })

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
    ? missingOptions.length > 2
      ? "Choose your options"
      : missingOptions.length
      ? `Choose ${missingOptions.join(" and ")}`
      : "Choose another combination"
    : !quote
    ? "Not available in your region"
    : !inStock
    ? "Out of stock"
    : designMissing ?? "Add to cart"

  const actionsRef = useRef<HTMLDivElement>(null)

  const inView = useIntersection(actionsRef, "0px")

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return false

    setIsAdding(true)
    setAddError(null)

    try {
      await addToCart({
        variantId: selectedVariant.id,
        quantity: clampedQuantity,
        countryCode,
        metadata: { design: designOf(design) },
      })
      clearProductDraft(product.id)
      return true
    } catch {
      // Next hides server action messages in production, so the shopper gets a plain one.
      setAddError(
        "We couldn't add this to your cart. Check the quantity and try again."
      )
      return false
    } finally {
      setIsAdding(false)
    }
  }

  const handleCheckout = async () => {
    if (await handleAddToCart()) {
      router.push(`/${countryCode}/checkout?step=address`)
    }
  }

  const blocked =
    !!designMissing ||
    !inStock ||
    !selectedVariant ||
    !quote ||
    !!disabled ||
    !isValidVariant

  return (
    <>
      <div className="flex flex-col gap-y-6" ref={actionsRef}>
        <ProductPrice quote={quote} isFrom={!selectedVariant} />
        <div className="flex flex-col gap-y-2">
          <QuantitySelect
            value={clampedQuantity}
            choices={quantityChoices}
            onChange={setQuantity}
            disabled={!!disabled || isAdding}
          />
          <LocalizedClientLink
            href={`/quote?product=${encodeURIComponent(product.title ?? "")}`}
            className="flex min-h-[44px] items-center self-start rounded-soft text-sm font-semibold text-brand-600 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            Need more than {maxQuantity.toLocaleString("en-US")} or a custom
            size? Get a quote
          </LocalizedClientLink>
        </div>
        {(product.variants?.length ?? 0) > 1 && (
          <div className="flex flex-col gap-y-6">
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

        <OrderSummary
          title={product.title ?? ""}
          quantity={clampedQuantity}
          choices={Object.values(options).filter(
            (value): value is string => !!value
          )}
          total={quote?.total ?? null}
          designFee={design.kind === "request" ? designFee ?? null : null}
          currencyCode={region.currency_code}
          actionLabel={actionLabel}
          blocked={blocked}
          isAdding={isAdding}
          onAdd={handleAddToCart}
          onCheckout={handleCheckout}
        />
        <ErrorMessage error={addError} data-testid="add-to-cart-error" />
        <DeliveryInfo currencyCode={region.currency_code} shipping={shipping} />
        <p className="text-sm text-ink-muted">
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
