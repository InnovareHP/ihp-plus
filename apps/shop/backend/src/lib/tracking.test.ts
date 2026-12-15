import { describe, expect, it } from 'vitest'
import { carrierOf, publicCarrierStatus } from './tracking'

describe('carrierOf', () => {
  it('names the carrier from the tracking link', () => {
    expect(
      carrierOf({
        tracking_number: '1234567890',
        tracking_url: 'https://www.dhl.com/global-en/home/tracking.html?tracking-id=1234567890',
      }),
    ).toBe('dhl')
    expect(
      carrierOf({
        tracking_number: '794600000000',
        tracking_url: 'https://www.fedex.com/fedextrack/?trknbr=794600000000',
      }),
    ).toBe('fedex')
  })

  it('ignores other carriers, look-alike hosts and missing links', () => {
    expect(carrierOf({ tracking_number: '1Z9', tracking_url: 'https://www.ups.com/track' })).toBe(
      null,
    )
    expect(carrierOf({ tracking_number: '1', tracking_url: 'https://notdhl.com/x' })).toBe(null)
    expect(carrierOf({ tracking_number: '1', tracking_url: 'https://fedex.com.evil.test/x' })).toBe(
      null,
    )
    expect(carrierOf({ tracking_number: '1', tracking_url: '' })).toBe(null)
    expect(carrierOf({ tracking_number: '', tracking_url: 'https://www.dhl.com/x' })).toBe(null)
  })
})

describe('publicCarrierStatus', () => {
  const stored = {
    carrier: 'dhl',
    code: 'transit',
    description: 'Arrived at sort facility',
    location: 'MANILA, PH',
    timestamp: '2026-12-15T06:00:00Z',
    checked_at: '2026-12-15T09:00:00Z',
  }

  it('passes on the latest scan without anything else on the shipment', () => {
    expect(publicCarrierStatus({ carrier_status: stored, staff_note: 'fragile' })).toEqual({
      carrier: 'dhl',
      code: 'transit',
      description: 'Arrived at sort facility',
      location: 'MANILA, PH',
      checked_at: '2026-12-15T09:00:00Z',
    })
  })

  it('gives nothing for a shipment that has not been checked or holds a broken status', () => {
    expect(publicCarrierStatus(null)).toBe(null)
    expect(publicCarrierStatus({})).toBe(null)
    expect(publicCarrierStatus({ carrier_status: { ...stored, carrier: 'ups' } })).toBe(null)
    expect(publicCarrierStatus({ carrier_status: { ...stored, code: 'lost' } })).toBe(null)
    expect(publicCarrierStatus({ carrier_status: { ...stored, description: 3 } })).toBe(null)
  })
})
