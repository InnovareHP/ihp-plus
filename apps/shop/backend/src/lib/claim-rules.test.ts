import { expect, it } from 'vitest'
import { deliveryFlag, staffOptions, validateRequest } from './claim-rules'

it('checks quantity, reason, requested remedy and photos', () => {
  expect(validateRequest('Damage', 'Refund', 1, 1, 0)).toMatch(/photo/)
  expect(validateRequest('Damage', 'Refund', 1, 1, 1)).toBe('')
  expect(validateRequest('Lost shipment', 'Replacement', 1, 1, 0)).toBe('')
  for (const n of [0, 2, -1, 0.5, NaN])
    expect(validateRequest('Other', 'Refund', n, 1, 0)).toBeTruthy()
  expect(validateRequest('Invalid', 'Refund', 1, 1, 0)).toBeTruthy()
})

it('flags late and unconfirmed deliveries for review', () => {
  expect(deliveryFlag(0)).toMatch(/manual/)
  expect(deliveryFlag(1, 14 * 86400000 + 1)).toMatch(/Within/)
  expect(deliveryFlag(1, 14 * 86400000 + 2)).toMatch(/Outside/)
})

it('separates staff approval, fulfillment and final resolution', () => {
  expect(staffOptions('Submitted')).not.toContain('Refund processed')
  expect(staffOptions('Awaiting evidence')).not.toContain('Submitted')
  expect(staffOptions('Reprint approved')).toContain('Replacement shipped')
  expect(staffOptions('Refund processed')).toContain('Resolved')
  expect(staffOptions('Resolved')).toEqual(['Internal note'])
})
