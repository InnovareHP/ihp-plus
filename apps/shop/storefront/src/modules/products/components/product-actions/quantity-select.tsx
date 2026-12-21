"use client"

import {
  Label,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react"

export interface QuantitySelectProps {
  value: number
  choices: number[]
  onChange: (value: number) => void
  disabled?: boolean
}

const chevron = "/shop/product/icon-chevron-down.svg"

export default function QuantitySelect({
  value,
  choices,
  onChange,
  disabled,
}: QuantitySelectProps) {
  return (
    <Listbox value={value} onChange={onChange} disabled={disabled}>
      <div className="relative flex w-full max-w-[430px] flex-col">
        <Label className="pb-1 text-base font-semibold leading-[1.55] text-ink">
          Quantity
          <span aria-hidden="true" className="ml-[3px] text-[#f03e3e]">
            *
          </span>
        </Label>
        <ListboxButton
          className="flex h-[50px] items-center justify-between rounded-[8px] border border-ink-muted bg-white py-[6px] pl-[17px] text-left text-sm text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60"
          data-testid="product-quantity"
        >
          {value.toLocaleString("en-US")}
          {/* The Figma's up-down chevron is one down chevron drawn twice, the top copy flipped. */}
          <span aria-hidden="true" className="mr-[13px] flex size-6 flex-col">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={chevron}
              alt=""
              width={24}
              height={12}
              className="rotate-180"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={chevron} alt="" width={24} height={12} />
          </span>
        </ListboxButton>
        <ListboxOptions
          anchor="bottom start"
          className="z-50 mt-1 flex max-h-72 w-[var(--button-width)] flex-col gap-y-1 overflow-auto rounded-[2px] border border-[#ced4da] bg-white p-1 shadow-[0px_7px_7px_-5px_#0000000a,0px_10px_15px_-5px_#0000000d,0px_1px_3px_0px_#0000000d] focus:outline-none"
        >
          {choices.map((choice) => (
            <ListboxOption
              key={choice}
              value={choice}
              className="cursor-pointer rounded-[2px] px-5 py-[13px] text-sm leading-[10px] text-ink-muted data-[focus]:bg-[#f8f9fa] data-[selected]:bg-[#edf4ff] data-[selected]:text-brand-600"
            >
              {choice.toLocaleString("en-US")}
            </ListboxOption>
          ))}
        </ListboxOptions>
      </div>
    </Listbox>
  )
}
