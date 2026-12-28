// Decorative: the surrounding headless option already carries the radio role and checked state.
const RadioDot = ({
  checked,
  "data-testid": dataTestId,
}: {
  checked: boolean
  "data-testid"?: string
}) => (
  <span
    aria-hidden="true"
    className={[
      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 bg-white",
      checked ? "border-brand-600" : "border-ink-muted",
    ].join(" ")}
    data-state={checked ? "checked" : "unchecked"}
    data-testid={dataTestId}
  >
    {checked && <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />}
  </span>
)

export default RadioDot
