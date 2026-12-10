import { describe, expect, it, vi } from 'vitest'
import { dhlTracker } from './dhl'
import { CarrierError } from './tracking'

const respond = (status: number, body: unknown = {}) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch

describe('dhlTracker', () => {
  it("reads the parcel's latest event and sends the key in DHL's header", async () => {
    const fetchImpl = respond(200, {
      shipments: [
        {
          status: {
            statusCode: 'transit',
            description: 'Arrived at sort facility',
            timestamp: '2026-12-10T03:00:00Z',
            location: { address: { addressLocality: 'MANILA - PHILIPPINES' } },
          },
        },
      ],
    })

    const status = await dhlTracker('key_1', fetchImpl)('1234567890')

    expect(status).toMatchObject({
      carrier: 'dhl',
      code: 'transit',
      description: 'Arrived at sort facility',
      location: 'MANILA - PHILIPPINES',
      timestamp: '2026-12-10T03:00:00Z',
    })
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api-eu.dhl.com/track/shipments?trackingNumber=1234567890',
      expect.objectContaining({ headers: expect.objectContaining({ 'DHL-API-Key': 'key_1' }) }),
    )
  })

  it('reports delivered parcels', async () => {
    const track = dhlTracker(
      'key',
      respond(200, { shipments: [{ status: { statusCode: 'delivered', status: 'Delivered' } }] }),
    )
    expect(await track('1')).toMatchObject({
      code: 'delivered',
      description: 'Delivered',
      location: null,
    })
  })

  it('spaces back-to-back lookups a second apart to stay under the rate limit', async () => {
    const wait = vi.fn(async () => undefined)
    const track = dhlTracker('key', respond(404), wait)

    await track('1')
    expect(wait).not.toHaveBeenCalled()
    await track('2')
    expect(wait).toHaveBeenCalledWith(expect.any(Number))
    expect(wait.mock.calls[0]![0]).toBeGreaterThan(900)
  })

  it('treats a parcel DHL has not scanned yet as no news', async () => {
    expect(await dhlTracker('key', respond(404))('1')).toBeNull()
  })

  it('throws on a rejected key so the job can log it', async () => {
    await expect(dhlTracker('bad', respond(401))('1')).rejects.toBeInstanceOf(CarrierError)
  })
})
