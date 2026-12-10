import { describe, expect, it } from 'vitest'
import { carrierOf } from './tracking'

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
