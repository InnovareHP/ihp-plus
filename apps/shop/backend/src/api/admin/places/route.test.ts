import { describe, expect, it, vi } from 'vitest'
import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'

const places = vi.hoisted(() => ({ suggestAddresses: vi.fn() }))
vi.mock('../../../lib/places', async (actual) => ({
  ...(await actual<typeof import('../../../lib/places')>()),
  placesClient: () => ({}),
  suggestAddresses: places.suggestAddresses,
}))

const { GET } = await import('./route')

const ask = async (query: Record<string, string>) => {
  const json = vi.fn()
  await GET({ query } as unknown as MedusaRequest, { json } as unknown as MedusaResponse)
  return json.mock.calls[0]?.[0]
}

describe('GET /admin/places', () => {
  it('suggests supplier addresses in either shop country', async () => {
    places.suggestAddresses.mockResolvedValue([{ id: 'p1', label: 'Ayala Ave, Makati' }])
    expect(await ask({ q: 'Ayala' })).toEqual({
      suggestions: [{ id: 'p1', label: 'Ayala Ave, Makati' }],
    })
    expect(places.suggestAddresses).toHaveBeenCalledWith({}, 'Ayala', 'any')
  })

  it('skips the lookup for too little text and answers empty when it fails', async () => {
    const before = places.suggestAddresses.mock.calls.length
    expect(await ask({ q: 'Ay' })).toEqual({ suggestions: [] })
    expect(places.suggestAddresses.mock.calls.length).toBe(before)
    places.suggestAddresses.mockRejectedValue(new Error('denied'))
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await ask({ q: 'Ayala' })).toEqual({ suggestions: [] })
  })
})
