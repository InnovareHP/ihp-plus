"use client"

import { changeDesign } from "@lib/data/cart"
import {
  designBlocker,
  designOf,
  draftOf,
  readDesign,
  type DesignDraft,
} from "@lib/util/design"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import CheckoutButton from "@modules/checkout/components/checkout-button"
import ErrorMessage from "@modules/checkout/components/error-message"
import Modal from "@modules/common/components/modal"
import DesignPicker from "@modules/products/components/product-actions/design-picker"
import { useParams } from "next/navigation"
import { useState } from "react"

export interface ChangeDesignProps {
  item: HttpTypes.StoreCartLineItem
  currencyCode: string
  designFee?: number | null
}

/** Edits a cart line's artwork or brief in place, so it need not be removed and added again. */
export default function ChangeDesign({
  item,
  currencyCode,
  designFee,
}: ChangeDesignProps) {
  const countryCode = useParams().countryCode as string
  const [isOpen, setIsOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState<DesignDraft>(() =>
    draftOf(readDesign(item.metadata))
  )
  const missing = designBlocker(draft)
  const title = item.product_title ?? item.title

  const open = () => {
    setDraft(draftOf(readDesign(item.metadata)))
    setError(null)
    setIsOpen(true)
  }

  const save = async () => {
    setIsSaving(true)
    setError(null)
    const result = await changeDesign({
      lineId: item.id,
      design: designOf(draft),
      countryCode,
    }).catch(() => ({ error: "We couldn't change the design. Try again." }))
    setIsSaving(false)
    if (result.error) setError(result.error)
    else setIsOpen(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={`Change design for ${title}`}
        className="flex min-h-[44px] items-center rounded-soft text-sm font-semibold text-brand-600 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
      >
        Change design
      </button>
      <Modal
        isOpen={isOpen}
        close={() => !isSaving && setIsOpen(false)}
        size="large"
        data-testid="change-design-modal"
      >
        <Modal.Title>Change design for {title}</Modal.Title>
        {/* Negative margins leave room for focus rings that the scroll box would clip. */}
        <div className="-mx-2 mt-4 min-h-0 overflow-y-auto px-2 pb-2">
          <DesignPicker
            value={draft}
            onChange={setDraft}
            disabled={isSaving}
            designFee={
              designFee == null
                ? null
                : convertToLocale({
                    amount: designFee,
                    currency_code: currencyCode,
                  })
            }
          />
        </div>
        <div className="mt-4 flex flex-col gap-y-2 border-t border-[#d9d9d9] pt-4">
          <ErrorMessage error={error} data-testid="change-design-error" />
          <div className="flex flex-wrap justify-end gap-3">
            <CheckoutButton
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </CheckoutButton>
            <CheckoutButton
              onClick={save}
              isLoading={isSaving}
              disabled={!!missing}
            >
              {missing ?? "Save design"}
            </CheckoutButton>
          </div>
        </div>
      </Modal>
    </>
  )
}
