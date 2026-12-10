export type Carrier = 'dhl' | 'fedex'

export type TrackingCode = 'pre-transit' | 'transit' | 'delivered' | 'failure' | 'unknown'

/** The latest carrier event for a parcel, as stored on the fulfillment's metadata for the portal. */
export type TrackingStatus = {
  carrier: Carrier
  code: TrackingCode
  description: string
  location: string | null
  timestamp: string | null
  checked_at: string
}

/** Looks one parcel up; null means the carrier has nothing on it yet. */
export type Tracker = (trackingNumber: string) => Promise<TrackingStatus | null>

export type Label = { tracking_number?: string | null; tracking_url?: string | null }

export class CarrierError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

const HOSTS: [Carrier, RegExp][] = [
  ['dhl', /(^|\.)dhl\.(com|de)$/],
  ['fedex', /(^|\.)fedex\.com$/],
]

/** Medusa labels have no carrier field, so the portal marks the carrier by the tracking link's host. */
export function carrierOf(label: Label): Carrier | null {
  if (!label.tracking_number || !label.tracking_url) return null
  try {
    const host = new URL(label.tracking_url).hostname
    return HOSTS.find(([, pattern]) => pattern.test(host))?.[0] ?? null
  } catch {
    return null
  }
}
