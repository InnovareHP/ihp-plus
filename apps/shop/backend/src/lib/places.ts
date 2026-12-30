import {
  type Address,
  AutocompleteCommand,
  GeocodeCommand,
  GeoPlacesClient,
  GetPlaceCommand,
} from '@aws-sdk/client-geo-places'

export interface AddressSuggestion {
  id: string
  label: string
}

export interface PickedAddress {
  address_1: string
  city: string
  province: string
  postal_code: string
  country_code: string
  // False when only a street was picked, so checkout can ask for the number.
  has_number: boolean
}

// The shop's two regions; Amazon Location filters by ISO 3166 alpha-3.
const COUNTRIES: Record<string, string> = { us: 'USA', ph: 'PHL' }

export const isPlacesCountry = (country: string) => country in COUNTRIES

let client: GeoPlacesClient | undefined

// Same key pair as the shop's email, so the lookup needs only an extra IAM permission.
export function placesClient() {
  const accessKeyId = process.env.SES_ACCESS_KEY_ID
  const secretAccessKey = process.env.SES_SECRET_ACCESS_KEY
  client ??= new GeoPlacesClient({
    region: process.env.PLACES_REGION || 'us-east-1',
    credentials: accessKeyId && secretAccessKey ? { accessKeyId, secretAccessKey } : undefined,
  })
  return client
}

type Sender = Pick<GeoPlacesClient, 'send'>

// Every label ends in the country, which the checkout already shows in its own field.
const withoutCountry = (label: string) => label.replace(/,\s*(United States|Philippines)$/i, '')

// Autocomplete drops a typed house number and answers street-level, so a full address is geocoded instead.
const startsWithNumber = (text: string) => /^\s*\d/.test(text)

// A bare US ZIP or Philippine postal code looks up that area, so the city and state fill first.
export const isPostalCode = (text: string) => /^\s*\d{4,5}(-\d{4})?\s*$/.test(text)

/** Addresses matching what has been typed so far, in one shop country or ('any') in both. */
export async function suggestAddresses(
  places: Sender,
  text: string,
  country: string,
): Promise<AddressSuggestion[]> {
  const codes =
    country === 'any' ? Object.values(COUNTRIES) : COUNTRIES[country] ? [COUNTRIES[country]] : []
  if (!codes.length) return []
  const common = {
    QueryText: text,
    MaxResults: 5,
    // Single use keeps the cheaper rate; nothing from the lookup is stored apart from the order's address.
    IntendedUse: 'SingleUse' as const,
  }
  // Street-level unless only a postal code was typed: a town picked mid-street emptied the Address field.
  const types = isPostalCode(text)
    ? (['PostalCode'] as const)
    : (['PointAddress', 'InterpolatedAddress', 'Street'] as const)
  const { ResultItems } = startsWithNumber(text)
    ? await places.send(
        new GeocodeCommand({
          ...common,
          Filter: { IncludeCountries: codes, IncludePlaceTypes: [...types] },
        }),
      )
    : await places.send(
        new AutocompleteCommand({
          ...common,
          Filter: { IncludeCountries: codes, IncludePlaceTypes: [...types] },
        }),
      )
  return (ResultItems ?? []).flatMap((item) =>
    item.PlaceId && (item.Address?.Label || item.Title)
      ? [{ id: item.PlaceId, label: withoutCountry(item.Address?.Label ?? item.Title ?? '') }]
      : [],
  )
}

// Metro Manila comes back split into numbered districts ("Fourth District NCR") nobody writes on a parcel.
function phProvince(address: Address | undefined) {
  const name = address?.SubRegion?.Name ?? address?.Region?.Name ?? ''
  return /\bNCR\b|National Capital Region/i.test(name) ? 'Metro Manila' : name
}

export function toPickedAddress(address: Address | undefined, country: string): PickedAddress {
  const street = [address?.AddressNumber, address?.Street].filter(Boolean).join(' ')
  // A Philippine address names its barangay; there the province is the sub-region, not the region.
  const barangay = country === 'ph' ? address?.District : undefined
  return {
    address_1: [street, barangay].filter(Boolean).join(', '),
    city: address?.Locality ?? '',
    province:
      country === 'ph'
        ? phProvince(address)
        : (address?.Region?.Code ?? address?.Region?.Name ?? ''),
    postal_code:
      (country === 'us' ? address?.PostalCode?.split('-')[0] : address?.PostalCode) ?? '',
    country_code: country,
    has_number: Boolean(address?.AddressNumber),
  }
}

/** The full address behind a suggestion, split into the checkout's fields. */
export async function pickAddress(
  places: Sender,
  id: string,
  country: string,
): Promise<PickedAddress> {
  const { Address } = await places.send(
    new GetPlaceCommand({ PlaceId: id, IntendedUse: 'SingleUse' }),
  )
  return toPickedAddress(Address, country)
}
