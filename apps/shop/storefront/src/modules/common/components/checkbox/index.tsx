import { Checkbox } from "@medusajs/ui"
import React, { useId } from "react"

type CheckboxProps = {
  checked?: boolean
  onChange?: () => void
  label: string
  name?: string
  "data-testid"?: string
}

const CheckboxWithLabel: React.FC<CheckboxProps> = ({
  checked = true,
  onChange,
  label,
  name,
  "data-testid": dataTestId,
}) => {
  // A fixed id would pair the wrong label once two checkboxes share a page.
  const id = useId()
  return (
    <div className="flex min-h-[44px] items-center gap-x-3">
      {/* Wrapped so the global floating-label rule (input ~ label) misses this label. */}
      <span className="flex shrink-0">
        <Checkbox
          className="h-6 w-6 shrink-0 rounded-base focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 [&>div]:h-5 [&>div]:w-5 [&>div]:!shadow-[inset_0_0_0_1px_#222222] data-[state=checked]:[&>div]:!bg-brand-600 data-[state=checked]:[&>div]:!shadow-none"
          id={id}
          role="checkbox"
          type="button"
          checked={checked}
          aria-checked={checked}
          onClick={onChange}
          name={name}
          data-testid={dataTestId}
        />
      </span>
      <label htmlFor={id} className="cursor-pointer text-sm leading-5 text-ink">
        {label}
      </label>
    </div>
  )
}

export default CheckboxWithLabel
