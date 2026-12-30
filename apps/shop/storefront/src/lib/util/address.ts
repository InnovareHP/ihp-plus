type AddressParts = {
  city?: string | null
  province?: string | null
  postal_code?: string | null
  country_code?: string | null
}

const isUS = (country?: string | null) => country?.toLowerCase() === "us"

/** Carriers need the state on US labels, while other countries may not have one. */
export const needsState = (country?: string | null) => isUS(country)

/** The words shoppers in that country use for these two fields. */
export const addressLabels = (country?: string | null) =>
  isUS(country)
    ? { postal: "ZIP code", state: "State" }
    : { postal: "Postal code", state: "State / Province" }

/** The city line of an address: "New York, NY 10118" in the US, postal code first elsewhere. */
export function cityLine(address?: AddressParts | null) {
  if (!address) return ""
  const { city, postal_code, country_code } = address
  const typed = address.province?.trim()
  const list = (...parts: (string | null | undefined)[]) =>
    parts.filter(Boolean).join(", ")

  if (!isUS(country_code)) return list(postal_code, city, typed)
  const state = typed?.length === 2 ? typed.toUpperCase() : typed
  return [list(city, state), postal_code].filter(Boolean).join(" ")
}
