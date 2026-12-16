type Days = { days_min?: unknown; days_max?: unknown } | null | undefined

// Shown until staff save their own days in the portal; the same as the original US shipping.
const DEFAULT_DAYS = { standard: [5, 7], rush: [2, 3] } as const

/** "5–7 business days" from a rate's saved days, or the default for that speed. */
export function deliveryDays(rate: Days, speed: "standard" | "rush") {
  const [fallbackMin, fallbackMax] = DEFAULT_DAYS[speed]
  const min = Number(rate?.days_min) || fallbackMin
  const max = Math.max(Number(rate?.days_max) || fallbackMax, min)
  return min === max
    ? `${min} business ${min === 1 ? "day" : "days"}`
    : `${min}–${max} business days`
}

/** The speed a checkout shipping option stands for, read from its type code. */
export function speedOf(option: { type?: { code?: string | null } | null }) {
  const code = option.type?.code
  return code === "standard" || code === "rush" ? code : null
}
