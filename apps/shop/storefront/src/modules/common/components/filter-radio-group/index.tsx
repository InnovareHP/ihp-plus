type FilterRadioGroupProps = {
  title: string
  items: {
    value: string
    label: string
  }[]
  value: string
  handleChange: (value: string) => void
  "data-testid"?: string
}

const FilterRadioGroup = ({
  title,
  items,
  value,
  handleChange,
  "data-testid": dataTestId,
}: FilterRadioGroupProps) => {
  return (
    <fieldset data-testid={dataTestId}>
      {/* A legend can't sit in a flex row, so the visible label is a twin and the legend stays for screen readers. */}
      <legend className="sr-only">{title}</legend>
      <div className="flex flex-wrap items-center gap-2">
        <span
          aria-hidden="true"
          className="mr-1 text-sm font-semibold text-ink"
        >
          {title}
        </span>
        {items.map((item) => {
          const checked = item.value === value
          return (
            <label
              key={item.value}
              className={[
                "inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-4 text-sm font-medium transition-colors",
                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-600 has-[:focus-visible]:ring-offset-2",
                checked
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-grey-50 text-ink hover:border-brand-600 hover:text-brand-600",
              ].join(" ")}
              data-testid="radio-label"
              data-active={checked}
            >
              <input
                type="radio"
                name={title}
                value={item.value}
                checked={checked}
                onChange={() => handleChange(item.value)}
                className="sr-only"
              />
              {item.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export default FilterRadioGroup
