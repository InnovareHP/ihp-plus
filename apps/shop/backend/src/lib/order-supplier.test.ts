import { describe, expect, it } from 'vitest'
import { pickSupplier, type OrderSupplier } from './order-supplier'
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
})
