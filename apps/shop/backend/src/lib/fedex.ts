import { CarrierError, type Tracker, type TrackingCode } from './tracking'

export type FedexCredentials = {
  apiKey: string
  secretKey: string
  /** https://apis.fedex.com in production, https://apis-sandbox.fedex.com for test keys. */
  baseUrl: string
}

type TrackResult = {
  error?: { code?: string; message?: string }
  latestStatusDetail?: {
    code?: string
    derivedCode?: string
    description?: string
    statusByLocale?: string
    scanLocation?: { city?: string; countryCode?: string }
  }
  dateAndTimes?: { type?: string; dateTime?: string }[]
}

// FedEx's two-letter status codes; anything else with a scan is still on its way.
const CODES: Record<string, TrackingCode> = {
  DL: 'delivered',
  OC: 'pre-transit',
  DE: 'failure',
  SE: 'failure',
  CA: 'failure',
  RS: 'failure',
}

/** FedEx Track API, which trades the project's key and secret for an hour-long OAuth token. */
export function fedexTracker(
  { apiKey, secretKey, baseUrl }: FedexCredentials,
  fetchImpl: typeof fetch = fetch,
): Tracker {
  let token: { value: string; expiresAt: number } | null = null

  async function accessToken() {
    if (token && token.expiresAt > Date.now()) return token.value
    const response = await fetchImpl(`${baseUrl}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: apiKey,
        client_secret: secretKey,
      }),
    })
    if (!response.ok) {
      throw new CarrierError(response.status, `FedEx sign-in answered ${response.status}`)
    }
    const body = (await response.json()) as { access_token: string; expires_in?: number }
    // Renew a minute early so a token never expires between the check and the call.
    const lifetime = ((body.expires_in ?? 3600) - 60) * 1000
    token = { value: body.access_token, expiresAt: Date.now() + lifetime }
    return token.value
  }

  return async (trackingNumber) => {
    const response = await fetchImpl(`${baseUrl}/track/v1/trackingnumbers`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${await accessToken()}`,
        'Content-Type': 'application/json',
        'X-locale': 'en_US',
      },
      body: JSON.stringify({
        includeDetailedScans: false,
        trackingInfo: [{ trackingNumberInfo: { trackingNumber } }],
      }),
    })
    if (!response.ok) {
      throw new CarrierError(response.status, `FedEx tracking answered ${response.status}`)
    }
    const body = (await response.json()) as {
      output?: { completeTrackResults?: { trackResults?: TrackResult[] }[] }
    }
    const result = body.output?.completeTrackResults?.[0]?.trackResults?.[0]
    if (!result) return null
    if (result.error) {
      // FedEx knows nothing of a parcel until its first scan, which is not an error worth logging.
      if (result.error.code === 'TRACKING.TRACKINGNUMBER.NOTFOUND') return null
      throw new CarrierError(200, `FedEx tracking refused: ${result.error.code ?? 'unknown'}`)
    }
    const detail = result.latestStatusDetail
    if (!detail) return null
    const code = detail.derivedCode ?? detail.code ?? ''
    const city = detail.scanLocation?.city
    return {
      carrier: 'fedex',
      code: CODES[code] ?? (code ? 'transit' : 'unknown'),
      description: detail.description || detail.statusByLocale || 'No details from FedEx',
      location: city ? [city, detail.scanLocation?.countryCode].filter(Boolean).join(', ') : null,
      timestamp: result.dateAndTimes?.[0]?.dateTime ?? null,
      checked_at: new Date().toISOString(),
    }
  }
}
