const Radio = ({
  checked,
  "data-testid": dataTestId,
}: {
  checked: boolean
  "data-testid"?: string
}) => {
  return (
    <>
      <button
        type="button"
        role="radio"
        aria-checked={checked}
        data-state={checked ? "checked" : "unchecked"}
        className="group relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        data-testid={dataTestId || "radio-button"}
      >
        <div className="flex h-[18px] w-[18px] items-center justify-center rounded-full border border-ink bg-white transition-colors group-hover:border-brand-600 group-disabled:!border-[#d9d9d9] group-disabled:!bg-grey-10 group-data-[state=checked]:border-brand-600 group-data-[state=checked]:bg-brand-600 motion-reduce:transition-none">
          {checked && (
            <span
              data-state={checked ? "checked" : "unchecked"}
              className="group flex items-center justify-center"
            >
              <div className="h-2 w-2 rounded-full bg-white group-disabled:bg-ink-muted"></div>
            </span>
          )}
        </div>
      </button>
    </>
  )
}

export default Radio
