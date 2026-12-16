import { describe, expect, it, vi } from 'vitest'
import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'

const places = vi.hoisted(() => ({ suggestAddresses: vi.fn() }))
vi.mock('../../../lib/places', async (actual) => ({
  ...(await actual<typeof import('../../../lib/places')>()),
  placesClient: () => ({}),
  suggestAddresses: places.suggestAddresses,
}))

const { GET } = await import('./route')

const ask = async (query: Record<string, string>, ip = '203.0.113.7') => {
  const json = vi.fn()
  await GET(
    { query, headers: { 'x-real-ip': ip } } as unknown as MedusaRequest,
    { json } as unknown as MedusaResponse,
  )
  return json.mock.calls[0]?.[0]
}

describe('GET /store/places', () => {
  it('answers the suggestions for the checkout country', async () => {
    places.suggestAddresses.mockResolvedValue([{ id: 'p1', label: '350 Fifth Ave' }])
    expect(await ask({ q: '350 Fif', country: 'US' })).toEqual({
      suggestions: [{ id: 'p1', label: '350 Fifth Ave' }],
    })
    expect(places.suggestAddresses).toHaveBeenCalledWith({}, '350 Fif', 'us')
  })

  it('skips the paid lookup for too little text or an unknown country', async () => {
    const before = places.suggestAddresses.mock.calls.length
    expect(await ask({ q: 'ab', country: 'us' })).toEqual({ suggestions: [] })
    expect(await ask({ q: 'Main St', country: 'ca' })).toEqual({ suggestions: [] })
    expect(places.suggestAddresses.mock.calls.length).toBe(before)
  })

  it('answers an empty list when the lookup fails, so checkout carries on', async () => {
    places.suggestAddresses.mockImplementation(async () => {
      throw new Error('AccessDeniedException')
    })
    expect(await ask({ q: 'Main St', country: 'us' })).toEqual({ suggestions: [] })
  })

  it('stops asking once one visitor has used up their lookups', async () => {
    places.suggestAddresses.mockResolvedValue([])
    const before = places.suggestAddresses.mock.calls.length
    for (let i = 0; i < 100; i++) await ask({ q: 'Main St', country: 'us' }, '198.51.100.9')
    expect(await ask({ q: 'Main St', country: 'us' }, '198.51.100.9')).toEqual({
      suggestions: [],
      limited: true,
    })
    expect(places.suggestAddresses.mock.calls.length - before).toBe(100)
  })
})
