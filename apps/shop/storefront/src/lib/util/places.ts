export type AddressSuggestion = { id: string; label: string }

export type PickedAddress = {
  address_1: string
  city: string
  province: string
  postal_code: string
  country_code: string
  /** False when only a street was picked; missing from an older shop server. */
  has_number?: boolean
}

export const PLACES_COUNTRIES = ["us", "ph"]

// The browser asks the shop directly, so the shop's per-visitor limit sees the visitor, not this server.
const placesUrl = (path: string, params: Record<string, string>) => {
  const url = new URL(path, process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL)
  for (const [key, value] of Object.entries(params))
    url.searchParams.set(key, value)
  return url
}

const headers = {
  "x-publishable-api-key": process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ?? "",
}

/** Addresses matching the typed text; an empty list whenever the lookup cannot help. */
export async function suggestAddresses(
  text: string,
  country: string,
  signal?: AbortSignal
): Promise<AddressSuggestion[]> {
  const response = await fetch(
    placesUrl("/store/places", { q: text, country }),
    { headers, signal }
  ).catch(() => null)
  const body = await response?.json().catch(() => null)
  return Array.isArray(body?.suggestions) ? body.suggestions : []
}

/** The full address behind a suggestion, or null so the customer types it instead. */
export async function pickAddress(
  id: string,
  country: string
): Promise<PickedAddress | null> {
  const response = await fetch(
    placesUrl(`/store/places/${encodeURIComponent(id)}`, { country }),
    { headers }
  ).catch(() => null)
  if (!response?.ok) return null
  const body = await response.json().catch(() => null)
  return body?.address ?? null
}
