import { HttpTypes } from "@medusajs/types"
import { CheckMini } from "@medusajs/icons"
import { clx } from "@medusajs/ui"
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
    <div className="flex flex-col gap-y-3">
      <span className="text-sm" id={`option-${option.id}`}>
        Select {title.toLowerCase()}
      </span>
      <div
        className="flex flex-wrap justify-between gap-2"
        role="group"
        aria-labelledby={`option-${option.id}`}
        data-testid={dataTestId}
      >
        {filteredOptions.map((v) => {
          return (
            <button
              type="button"
              aria-pressed={v === current}
              onClick={() => updateOption(option.id, v)}
              key={v}
              className={clx(
                "border-ui-border-base bg-ui-bg-subtle border text-small-regular min-h-10 rounded-rounded p-2 flex-1 min-w-[120px] flex items-center justify-center gap-x-1",
                {
                  "border-ui-border-interactive border-2 font-semibold":
                    v === current,
                  "hover:shadow-elevation-card-rest transition-shadow ease-in-out duration-150":
                    v !== current,
                }
              )}
              disabled={disabled}
              data-testid="option-button"
            >
              {v === current && <CheckMini aria-hidden />}
              {v}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default OptionSelect
