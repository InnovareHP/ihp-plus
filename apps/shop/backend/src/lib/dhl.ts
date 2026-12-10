import { CarrierError, type Tracker, type TrackingCode } from './tracking'

const DHL_TRACKING_API = 'https://api-eu.dhl.com/track/shipments'
const CODES: TrackingCode[] = ['pre-transit', 'transit', 'delivered', 'failure', 'unknown']

/** DHL Shipment Tracking - Unified, which needs only the app's API key. */
export function dhlTracker(apiKey: string, fetchImpl: typeof fetch = fetch): Tracker {
  return async (trackingNumber) => {
    const url = `${DHL_TRACKING_API}?trackingNumber=${encodeURIComponent(trackingNumber)}`
    const response = await fetchImpl(url, {
      headers: { 'DHL-API-Key': apiKey, Accept: 'application/json' },
    })
    // DHL answers 404 until the parcel's first scan, which is not an error worth logging.
    if (response.status === 404) return null
    if (!response.ok) {
      throw new CarrierError(response.status, `DHL tracking answered ${response.status}`)
    }
    const body = (await response.json()) as {
      shipments?: {
        status?: {
          statusCode?: string
          status?: string
          description?: string
          timestamp?: string
          location?: { address?: { addressLocality?: string } }
        }
      }[]
    }
    const status = body.shipments?.[0]?.status
    if (!status) return null
    return {
      carrier: 'dhl',
      code: CODES.find((c) => c === status.statusCode) ?? 'unknown',
      description: status.description || status.status || 'No details from DHL',
      location: status.location?.address?.addressLocality ?? null,
      timestamp: status.timestamp ?? null,
      checked_at: new Date().toISOString(),
    }
  }
}
