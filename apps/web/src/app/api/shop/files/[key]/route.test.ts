import { beforeEach, describe, expect, it, vi } from 'vitest'

const guard = vi.hoisted(() => ({
  getSession: vi.fn(),
  readProfile: vi.fn(),
  membershipOf: vi.fn(() => ({ organizationId: 'org-1' })),
  canManageOrganization: vi.fn(() => true),
}))
const config = vi.hoisted(() => ({ isShopConfigured: vi.fn(() => true) }))
const service = vi.hoisted(() => ({ shopFileLocation: vi.fn() }))

vi.mock('@/lib/auth-guard', () => guard)
vi.mock('@/lib/shop', () => config)
vi.mock('@/features/shop/service', () => service)

const { GET } = await import('./route')

const KEY = 'artwork-0f8e2b1c-1234-4abc-9def-0123456789ab.png'

function open(key: string) {
  return GET(new Request(`https://portal.test/api/shop/files/${key}`), {
    params: Promise.resolve({ key }),
  })
}

describe('GET /api/shop/files/[key]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    guard.getSession.mockResolvedValue({ user: { id: 'user-1' } })
    guard.readProfile.mockResolvedValue({ onboardingCompletedAt: new Date() })
    guard.canManageOrganization.mockReturnValue(true)
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('sends an admin on to wherever the shop stores the file', async () => {
    service.shopFileLocation.mockResolvedValue(`https://shop-api.test/static/${KEY}`)
    const response = await open(KEY)

    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe(`https://shop-api.test/static/${KEY}`)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(service.shopFileLocation).toHaveBeenCalledWith(KEY)
  })

  it('answers 401 signed out and 404 to a non-admin, a path or an unknown file', async () => {
    guard.getSession.mockResolvedValueOnce(null)
    expect((await open(KEY)).status).toBe(401)
    guard.canManageOrganization.mockReturnValueOnce(false)
    expect((await open(KEY)).status).toBe(404)
    expect((await open('../admin')).status).toBe(404)
    expect(service.shopFileLocation).not.toHaveBeenCalled()

    service.shopFileLocation.mockResolvedValueOnce(null)
    expect((await open(KEY)).status).toBe(404)
  })

  it('answers 502 when the shop does not answer', async () => {
    service.shopFileLocation.mockRejectedValueOnce(new Error('ECONNREFUSED'))
    expect((await open(KEY)).status).toBe(502)
  })
})
