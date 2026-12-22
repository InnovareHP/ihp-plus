import { describe, expect, it } from 'vitest'
import { checkOrder, requirementsOf } from './requirements'

const none = {
  min_quantity: null,
  lead_time_days: null,
  file_types: [],
  min_dpi: null,
  print_methods: [],
}

describe('requirementsOf', () => {
  it('lists every set requirement in order', () => {
    expect(
      requirementsOf({
        min_quantity: 1500,
        lead_time_days: 7,
        file_types: ['PNG', 'PDF'],
        min_dpi: 300,
        print_methods: ['DTF'],
      }),
    ).toEqual(['Min 1,500 pcs', '7 days lead time', 'PNG, PDF', '300 dpi', 'DTF'])
  })

  it('says day for a one-day lead time and skips what is unset', () => {
    expect(requirementsOf({ ...none, lead_time_days: 1 })).toEqual(['1 day lead time'])
    expect(requirementsOf(none)).toEqual([])
  })
})

describe('checkOrder', () => {
  const abc = {
    min_quantity: 50,
    lead_time_days: 1,
    file_types: ['PNG', 'PDF'],
    min_dpi: 300,
    print_methods: ['DTF'],
  }
  const order = { quantity: 100, designFiles: ['front.png', 'back.PDF'], designRequests: 0 }

  it('passes an order that meets every requirement it can check', () => {
    expect(checkOrder(abc, order)).toEqual([
      { label: 'Quantity', status: 'ok', detail: '100 pcs meets their minimum of 50.' },
      { label: 'Design files', status: 'ok', detail: 'Every file is one they accept (PNG, PDF).' },
      { label: 'Resolution', status: 'info', detail: 'Check the design is at least 300 dpi.' },
      { label: 'Lead time', status: 'info', detail: 'They need 1 day to make it.' },
      { label: 'Print methods', status: 'info', detail: 'DTF' },
    ])
  })

  it('warns about a short order and files they do not take', () => {
    const checks = checkOrder(abc, { ...order, quantity: 20, designFiles: ['a.ai', 'b.ai'] })
    expect(checks[0]).toEqual({
      label: 'Quantity',
      status: 'warn',
      detail: '20 pcs, under their minimum of 50.',
    })
    expect(checks[1]).toEqual({
      label: 'Design files',
      status: 'warn',
      detail: 'AI is not in what they accept (PNG, PDF).',
    })
  })

  it('notes lines the shop designs and checks nothing a supplier did not set', () => {
    expect(checkOrder(none, { quantity: 5, designFiles: [], designRequests: 2 })).toEqual([
      {
        label: 'Design by us',
        status: 'info',
        detail: '2 lines need a design made before it can print.',
      },
    ])
  })
})
