import { HttpTypes } from "@medusajs/types"
import React from "react"

type OptionSelectProps = {
  option: HttpTypes.StoreProductOption
  current: string | undefined
  updateOption: (title: string, value: string) => void
  title: string
  disabled: boolean
  "data-testid"?: string
}

const OptionSelect: React.FC<OptionSelectProps> = ({
  option,
  current,
  updateOption,
  title,
  "data-testid": dataTestId,
  disabled,
}) => {
  const filteredOptions = (option.values ?? []).map((v) => v.value)

  return (
    <div className="flex flex-col gap-y-2">
      <span
        className="text-base font-semibold text-ink"
        id={`option-${option.id}`}
      >
        {title}
        <span aria-hidden="true" className="ml-[3px] text-[#f03e3e]">
          *
        </span>
      </span>
      <div
        className="grid grid-cols-2 gap-[19px] xsmall:grid-cols-3"
        role="group"
        aria-labelledby={`option-${option.id}`}
        data-testid={dataTestId}
      >
        {filteredOptions.map((v) => {
          const selected = v === current
          return (
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => updateOption(option.id, v)}
              key={v}
              className={[
                "flex min-h-[77px] items-center justify-center rounded-[10px] p-3 text-sm text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none",
                selected
                  ? "border-2 border-brand-600 bg-canvas font-semibold"
                  : "border border-[#d9d9d9] bg-white hover:border-ink-muted",
              ].join(" ")}
              disabled={disabled}
              data-testid="option-button"
            >
              {v}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default OptionSelect
