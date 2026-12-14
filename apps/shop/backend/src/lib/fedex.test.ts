import { describe, expect, it, vi } from 'vitest'
import { fedexTracker } from './fedex'
import { CarrierError } from './tracking'

const CREDENTIALS = {
  apiKey: 'fx_key',
  secretKey: 'fx_secret',
  baseUrl: 'https://apis-sandbox.fedex.com',
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const token = () => json({ access_token: 'tok_1', expires_in: 3600 })

const result = (trackResult: unknown) => ({
  output: { completeTrackResults: [{ trackResults: [trackResult] }] },
})

function fedex(...responses: Response[]) {
  const fetchImpl = vi.fn()
  responses.forEach((r) => fetchImpl.mockResolvedValueOnce(r))
  return { fetchImpl, track: fedexTracker(CREDENTIALS, fetchImpl as unknown as typeof fetch) }
}

describe('fedexTracker', () => {
  it('signs in with the key and secret, then reads the latest status', async () => {
    const { fetchImpl, track } = fedex(
      token(),
      json(
        result({
          latestStatusDetail: {
            code: 'IT',
            description: 'In transit',
            scanLocation: { city: 'MEMPHIS', countryCode: 'US' },
          },
          dateAndTimes: [{ type: 'ACTUAL_PICKUP', dateTime: '2026-12-10T03:00:00-06:00' }],
        }),
      ),
    )

    const status = await track('794600000000')

    expect(status).toMatchObject({
      carrier: 'fedex',
      code: 'transit',
      description: 'In transit',
      location: 'MEMPHIS, US',
      timestamp: '2026-12-10T03:00:00-06:00',
    })
    const [tokenUrl, tokenInit] = fetchImpl.mock.calls[0]!
    expect(tokenUrl).toBe('https://apis-sandbox.fedex.com/oauth/token')
    expect(String(tokenInit.body)).toBe(
      'grant_type=client_credentials&client_id=fx_key&client_secret=fx_secret',
    )
    const [trackUrl, trackInit] = fetchImpl.mock.calls[1]!
    expect(trackUrl).toBe('https://apis-sandbox.fedex.com/track/v1/trackingnumbers')
    expect(trackInit.headers.Authorization).toBe('Bearer tok_1')
    expect(JSON.parse(trackInit.body).trackingInfo).toEqual([
      { trackingNumberInfo: { trackingNumber: '794600000000' } },
    ])
  })

  it('reuses one token across parcels in the same run', async () => {
    const delivered = () => json(result({ latestStatusDetail: { code: 'DL' } }))
    const { fetchImpl, track } = fedex(token(), delivered(), delivered())

    expect(await track('1')).toMatchObject({
      code: 'delivered',
      description: 'No details from FedEx',
    })
    await track('2')

    expect(fetchImpl).toHaveBeenCalledTimes(3)
  })

  it('treats a parcel FedEx has not scanned yet as no news', async () => {
    const { track } = fedex(
      token(),
      json(result({ error: { code: 'TRACKING.TRACKINGNUMBER.NOTFOUND' } })),
    )
    expect(await track('1')).toBeNull()
  })

  it('throws when FedEx rejects the keys so the job can log it', async () => {
    const { track } = fedex(json({ errors: [{ code: 'NOT.AUTHORIZED.ERROR' }] }, 401))
    await expect(track('1')).rejects.toBeInstanceOf(CarrierError)
  })

  it('throws on any other FedEx refusal', async () => {
    const { track } = fedex(
      token(),
      json(result({ error: { code: 'TRACKING.TRACKINGNUMBER.INVALID' } })),
    )
    await expect(track('1')).rejects.toThrow('TRACKING.TRACKINGNUMBER.INVALID')
  })
})
