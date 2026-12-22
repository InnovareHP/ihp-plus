import { describe, expect, it } from 'vitest'
import { requirementsOf } from './requirements'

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
