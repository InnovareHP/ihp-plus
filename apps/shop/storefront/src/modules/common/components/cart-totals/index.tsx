"use client"

import { convertToLocale } from "@lib/util/money"
import React from "react"

type CartTotalsProps = {
  totals: {
    total?: number | null
    subtotal?: number | null
    tax_total?: number | null
    currency_code: string
    item_subtotal?: number | null
    shipping_subtotal?: number | null
    discount_subtotal?: number | null
    credit_line_total?: number | null
  }
  /** Shown instead of a price while no delivery method is chosen, so $0.00 never reads as free. */
  shippingPending?: string
}

const CartTotals: React.FC<CartTotalsProps> = ({ totals, shippingPending }) => {
  const {
    currency_code,
    total,
    tax_total,
    item_subtotal,
    shipping_subtotal,
    discount_subtotal,
    credit_line_total,
  } = totals

  return (
    <div>
      <div className="flex flex-col gap-y-3 text-sm font-medium text-ink-muted">
        <div className="flex items-center justify-between gap-x-4">
          <span>Subtotal (excl. shipping and taxes)</span>
          <span data-testid="cart-subtotal" data-value={item_subtotal || 0}>
            {convertToLocale({ amount: item_subtotal ?? 0, currency_code })}
          </span>
        </div>
        <div className="flex items-center justify-between gap-x-4">
          <span>Shipping</span>
          <span
            className="text-right"
            data-testid="cart-shipping"
            data-value={shipping_subtotal || 0}
          >
            {shippingPending ??
              convertToLocale({
                amount: shipping_subtotal ?? 0,
                currency_code,
              })}
          </span>
        </div>
        {!!discount_subtotal && (
          <div className="flex items-center justify-between gap-x-4">
            <span>Discount</span>
            <span
              className="text-[#076d0a]"
              data-testid="cart-discount"
              data-value={discount_subtotal || 0}
            >
              -{" "}
              {convertToLocale({
                amount: discount_subtotal ?? 0,
                currency_code,
              })}
            </span>
          </div>
        )}
        {!!credit_line_total && (
          // Orders show refunds as credit lines, so the total would otherwise disagree with the rows above it.
          <div className="flex items-center justify-between gap-x-4">
            <span>Refunds and credits</span>
            <span className="text-[#076d0a]" data-testid="cart-credits">
              - {convertToLocale({ amount: credit_line_total, currency_code })}
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="flex gap-x-1 items-center ">Taxes</span>
          <span data-testid="cart-taxes" data-value={tax_total || 0}>
            {convertToLocale({ amount: tax_total ?? 0, currency_code })}
          </span>
        </div>
      </div>
      <div className="mt-4 flex items-end justify-between gap-x-4 border-t-2 border-[#d9d9d9] pt-4">
        <span className="text-sm font-semibold text-ink">
          {shippingPending ? "Total before shipping" : "Total"}
        </span>
        <span
          className="font-display text-[32px] font-semibold leading-[25px] text-ink"
          data-testid="cart-total"
          data-value={total || 0}
        >
          {convertToLocale({ amount: total ?? 0, currency_code })}
        </span>
      </div>
    </div>
  )
}

export default CartTotals
