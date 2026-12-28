export const optionCardClass = (selected: boolean) =>
  [
    "flex cursor-pointer rounded-[10px] text-sm text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60 motion-reduce:transition-none",
    // The thinner unselected border gets a pixel more padding so picking a card never shifts it.
    selected
      ? "border-2 border-brand-600 bg-brand-100/40 p-4"
      : "border border-[#d9d9d9] bg-white p-[17px] hover:border-ink-muted",
  ].join(" ")
