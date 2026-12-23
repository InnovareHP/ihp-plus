import { describe, expect, it } from 'vitest'
import { markSent, pickSupplier, supplierToSend, type OrderSupplier } from './order-supplier'
import type { Proof } from './proof'

const approved: Proof = { status: 'approved', round: 1, files: [], sent_at: '2026-12-20T00:00:00Z' }
const abc = { id: 's1', name: 'ABC Prints', email: 'orders@abc.example', active: true }
const now = new Date('2026-12-23T08:00:00Z')

describe('pickSupplier', () => {
  it('records who picked which supplier and when', () => {
    expect(pickSupplier(approved, null, abc, 'Ana', now)).toEqual({
      id: 's1',
      name: 'ABC Prints',
      email: 'orders@abc.example',
      picked_at: '2026-12-23T08:00:00.000Z',
      picked_by: 'Ana',
    })
  })

  it('clears the pick when no supplier is given', () => {
    const current = pickSupplier(approved, null, abc, 'Ana', now)
    expect(pickSupplier(approved, current, null, 'Ana', now)).toBeNull()
  })

  it('waits for an approved proof', () => {
    expect(() => pickSupplier(null, null, abc, 'Ana', now)).toThrow('approves the proof')
    expect(() => pickSupplier({ ...approved, status: 'sent' }, null, abc, 'Ana', now)).toThrow(
      'approves the proof',
    )
  })

  it('refuses an inactive supplier and any change once the order was sent', () => {
    expect(() => pickSupplier(approved, null, { ...abc, active: false }, 'Ana', now)).toThrow(
      'ABC Prints is inactive',
    )
    const sent: OrderSupplier = { ...abc, picked_at: '', picked_by: 'Ana', sent_at: 'x' }
    expect(() => pickSupplier(approved, sent, null, 'Ana', now)).toThrow('already sent to ABC')
  })

  it('refuses a pick once the order is printing or shipped', () => {
    const printing = { ...approved, printing_at: '2026-12-21T00:00:00Z' }
    expect(() => pickSupplier(printing, null, abc, 'Ana', now)).toThrow(
      'already printing or shipped',
    )
    expect(() => pickSupplier(approved, null, abc, 'Ana', now, true)).toThrow(
      'already printing or shipped',
    )
  })
})

describe('sending to the supplier', () => {
  const picked: OrderSupplier = { ...abc, picked_at: '2026-12-22T00:00:00Z', picked_by: 'Ana' }
  const ready = { status: 'pending', proof: approved, supplier: picked, shipped: false }

  it('needs an approved, live order with a picked supplier and a design', () => {
    expect(supplierToSend(ready, 1)).toBe(picked)
    expect(() => supplierToSend({ ...ready, status: 'canceled' }, 1)).toThrow('canceled')
    expect(() => supplierToSend({ ...ready, proof: null }, 1)).toThrow('approves the proof')
    expect(() => supplierToSend({ ...ready, supplier: null }, 1)).toThrow('Pick a supplier')
    expect(() => supplierToSend(ready, 0)).toThrow('no design')
  })

  it('refuses a first send once printing or shipped, but still allows a resend', () => {
    const printing = { ...approved, printing_at: '2026-12-21T00:00:00Z' }
    expect(() => supplierToSend({ ...ready, proof: printing }, 1)).toThrow('already printing')
    expect(() => supplierToSend({ ...ready, shipped: true }, 1)).toThrow('already printing')
    const sent = { ...picked, sent_at: '2026-12-20T00:00:00Z' }
    expect(supplierToSend({ ...ready, supplier: sent, shipped: true }, 1)).toBe(sent)
  })

  it('keeps the first send time and logs every send', () => {
    const first = markSent(picked, 'Ana', new Date('2026-12-23T01:00:00Z'))
    const again = markSent(first, 'Ben', new Date('2026-12-23T05:00:00Z'))
    expect(again.sent_at).toBe('2026-12-23T01:00:00.000Z')
    expect(again.sends).toEqual([
      { at: '2026-12-23T01:00:00.000Z', by: 'Ana' },
      { at: '2026-12-23T05:00:00.000Z', by: 'Ben' },
    ])
  })
})
