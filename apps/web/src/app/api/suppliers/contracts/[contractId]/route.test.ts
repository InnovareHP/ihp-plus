import { beforeEach, describe, expect, it, vi } from 'vitest'

const guard = vi.hoisted(() => ({
  getSession: vi.fn(),
  readProfile: vi.fn(),
  membershipOf: vi.fn(() => ({ organizationId: 'org-1' })),
  canManageOrganization: vi.fn(() => true),
}))
const config = vi.hoisted(() => ({ isShopConfigured: vi.fn(() => true) }))
const service = vi.hoisted(() => ({ readContract: vi.fn() }))

vi.mock('@/lib/auth-guard', () => guard)
vi.mock('@/lib/shop', () => config)
vi.mock('@/features/suppliers/service', () => service)

const { GET } = await import('./route')

const ID = '0d9e8f7a-6b5c-4d3e-9f1a-2b3c4d5e6f70'

function open(contractId: string) {
  return GET(new Request(`https://portal.test/api/suppliers/contracts/${contractId}`), {
    params: Promise.resolve({ contractId }),
  })
}

describe('GET /api/suppliers/contracts/[contractId]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    guard.getSession.mockResolvedValue({ user: { id: 'user-1' } })
    guard.readProfile.mockResolvedValue({ onboardingCompletedAt: new Date() })
    guard.canManageOrganization.mockReturnValue(true)
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('serves the stored contract inline to an admin, never cached', async () => {
    service.readContract.mockResolvedValue({
      name: 'ABC contract.pdf',
      mime: 'application/pdf',
      content: Buffer.from('%PDF-1.7'),
    })
    const response = await open(ID)

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('application/pdf')
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(response.headers.get('content-disposition')).toBe(
      "inline; filename*=UTF-8''ABC%20contract.pdf",
    )
    expect(await response.text()).toBe('%PDF-1.7')
    expect(service.readContract).toHaveBeenCalledWith(ID)
  })

  it('answers 401 signed out and 404 to anyone who is not an admin', async () => {
    guard.getSession.mockResolvedValueOnce(null)
    expect((await open(ID)).status).toBe(401)
    guard.canManageOrganization.mockReturnValueOnce(false)
    expect((await open(ID)).status).toBe(404)
    expect(service.readContract).not.toHaveBeenCalled()
  })

  it('answers 404 for a bad or missing contract and 502 when the shop fails', async () => {
    expect((await open('../orders')).status).toBe(404)
    service.readContract.mockRejectedValueOnce(Object.assign(new Error('x'), { status: 404 }))
    expect((await open(ID)).status).toBe(404)
    service.readContract.mockRejectedValueOnce(new Error('down'))
    expect((await open(ID)).status).toBe(502)
  })
})
