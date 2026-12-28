"use client"

import React, { useId, useRef, useState } from "react"
import Input from "@modules/common/components/input"
import {
  type AddressSuggestion,
  type PickedAddress,
  PLACES_COUNTRIES,
  pickAddress,
  suggestAddresses,
} from "@lib/util/places"

type AddressAutocompleteProps = Omit<
  React.ComponentProps<typeof Input>,
  "onKeyDown" | "onBlur"
> & {
  /** Used while the form's country field is still empty, e.g. a single-country region. */
  fallbackCountry?: string
  /** Called with the picked address; without it the form's own fields are filled in place. */
  onPick?: (address: PickedAddress) => void
  /** The prefix of the sibling field names, e.g. "shipping_address.". */
  fieldPrefix?: string
}

const MIN_TEXT = 3
const WAIT_MS = 300

// Uncontrolled forms (the address book) read their fields straight from the DOM on submit.
function fillForm(
  form: HTMLFormElement | null | undefined,
  prefix: string,
  address: PickedAddress
) {
  for (const key of ["city", "province", "postal_code"] as const) {
    const field = form?.elements.namedItem(`${prefix}${key}`)
    if (field instanceof HTMLInputElement) field.value = address[key]
  }
}

const AddressAutocomplete = ({
  fallbackCountry = "",
  onPick,
  fieldPrefix = "",
  onChange,
  ...inputProps
}: AddressAutocompleteProps) => {
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pending = useRef<AbortController>(undefined)
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([])
  const [active, setActive] = useState(-1)
  const [needStreet, setNeedStreet] = useState(false)
  const open = suggestions.length > 0

  // Read when asked, so a country changed after typing began is the one searched.
  const country = () => {
    const field = inputRef.current?.form?.elements.namedItem(
      `${fieldPrefix}country_code`
    )
    const chosen = field instanceof HTMLSelectElement ? field.value : ""
    return (chosen || fallbackCountry).toLowerCase()
  }

  const close = () => {
    if (timer.current) clearTimeout(timer.current)
    pending.current?.abort()
    setSuggestions([])
    setActive(-1)
  }

  const lookUp = (text: string) => {
    if (timer.current) clearTimeout(timer.current)
    pending.current?.abort()
    const where = country()
    if (text.trim().length < MIN_TEXT || !PLACES_COUNTRIES.includes(where)) {
      setSuggestions([])
      return
    }
    // Waiting for a pause in typing keeps the paid lookups to a handful per address.
    timer.current = setTimeout(async () => {
      const controller = new AbortController()
      pending.current = controller
      const found = await suggestAddresses(
        text.trim(),
        where,
        controller.signal
      )
      if (controller.signal.aborted) return
      setSuggestions(found)
      setActive(-1)
    }, WAIT_MS)
  }

  const pick = async (suggestion: AddressSuggestion) => {
    close()
    const picked = await pickAddress(suggestion.id, country())
    if (!picked) return
    const input = inputRef.current
    const typed = input?.value.trim() ?? ""
    // A ZIP picked on its own fills the area, then the field asks for the street; otherwise typing is kept.
    const zipOnly = !picked.address_1 && /^\d{4,5}(-\d{4})?$/.test(typed)
    setNeedStreet(zipOnly)
    const address = {
      ...picked,
      address_1: picked.address_1 || (zipOnly ? "" : typed),
    }
    if (onPick) onPick(address)
    else if (input) {
      input.value = address.address_1
      fillForm(input.form, fieldPrefix, address)
    }
    // A street without a house number still needs one, so the cursor stays in the field.
    input?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      setActive((i) => (i + step + suggestions.length) % suggestions.length)
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault()
      const chosen = suggestions[active]
      if (chosen) void pick(chosen)
    } else if (event.key === "Escape") {
      event.preventDefault()
      close()
    }
  }

  return (
    <div className="relative">
      <Input
        {...inputProps}
        ref={inputRef}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        onChange={(event) => {
          setNeedStreet(false)
          onChange?.(event)
          lookUp(event.target.value)
        }}
        onKeyDown={onKeyDown}
        onBlur={close}
      />
      <ul
        id={listId}
        role="listbox"
        aria-label="Suggested addresses"
        hidden={!open}
        className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-[10px] border border-[#d9d9d9] bg-white py-1 shadow-lg"
        data-testid="address-suggestions"
      >
        {suggestions.map((suggestion, index) => (
          <li
            key={suggestion.id}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === active}
            // Mouse down, not click, so the field keeps focus and does not close the list first.
            onMouseDown={(event) => {
              event.preventDefault()
              void pick(suggestion)
            }}
            onMouseEnter={() => setActive(index)}
            className={`flex min-h-[44px] cursor-pointer items-center break-words px-4 py-2 text-sm text-ink ${
              index === active ? "bg-brand-100" : ""
            }`}
          >
            {suggestion.label}
          </li>
        ))}
      </ul>
      <p
        className="mt-1 text-sm text-ink"
        role="status"
        hidden={!needStreet}
        data-testid="address-need-street"
      >
        {needStreet
          ? "City, state and ZIP are filled in. Now type the street and house number."
          : ""}
      </p>
      <span className="sr-only" aria-live="polite">
        {open
          ? `${suggestions.length} suggested ${
              suggestions.length === 1 ? "address" : "addresses"
            }. Use the arrow keys to choose.`
          : ""}
      </span>
    </div>
  )
}

export default AddressAutocomplete
