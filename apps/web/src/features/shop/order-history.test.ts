import { describe, expect, it } from 'vitest'
import { orderHistory } from './order-history'

const placed = { placedAt: '2026-12-01T00:00:00Z', proof: null, supplier: null, fulfillments: [] }

describe('orderHistory', () => {
  it('is just the placed order while nothing else has happened', () => {
    expect(orderHistory(placed)).toEqual([
      { step: 'open', label: 'Open', detail: 'Order placed', at: '2026-12-01T00:00:00Z' },
    ])
  })

  it('runs open, proofing, processing, order sent and shipped in time order', () => {
    const history = orderHistory({
      ...placed,
      proof: {
        status: 'approved',
        round: 2,
        files: [],
        sent_at: '2026-12-02T00:00:00Z',
        approved_at: '2026-12-03T00:00:00Z',
      },
      supplier: {
        id: 's1',
        name: 'ABC Prints',
        email: 'orders@abc.example',
        picked_at: '2026-12-04T00:00:00Z',
        picked_by: 'Ana Cruz',
        sent_at: '2026-12-05T00:00:00Z',
        sends: [
          { at: '2026-12-05T00:00:00Z', by: 'Ana Cruz' },
          { at: '2026-12-06T00:00:00Z', by: 'Ben Reyes' },
        ],
      },
      fulfillments: [
        {
          id: 'f1',
          createdAt: '2026-12-07T00:00:00Z',
          shippedAt: '2026-12-08T00:00:00Z',
          deliveredAt: null,
          tracking: [],
          carrierStatus: null,
        },
      ],
    })
    expect(history.map((entry) => `${entry.label}: ${entry.detail}`)).toEqual([
      'Open: Order placed',
      'Proofing: Proof round 2 sent to the customer',
      'Proofing: Customer approved the proof',
      'Processing: ABC Prints picked by Ana Cruz',
      'Order sent: Emailed to ABC Prints by Ana Cruz',
      'Order sent: Resent to ABC Prints by Ben Reyes',
      'Shipped: Parcel shipped',
    ])
  })
})
