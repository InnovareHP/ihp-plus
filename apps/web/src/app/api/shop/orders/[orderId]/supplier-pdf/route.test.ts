import { beforeEach, describe, expect, it, vi } from 'vitest'

const guard = vi.hoisted(() => ({
  getSession: vi.fn(),
  readProfile: vi.fn(),
  membershipOf: vi.fn(() => ({ organizationId: 'org-1' })),
  canManageOrganization: vi.fn(() => true),
}))
const config = vi.hoisted(() => ({ isShopConfigured: vi.fn(() => true) }))
const service = vi.hoisted(() => ({ readSupplierPdf: vi.fn() }))

vi.mock('@/lib/auth-guard', () => guard)
vi.mock('@/lib/shop', () => config)
vi.mock('@/features/shop/service', () => service)

const { GET } = await import('./route')

const ID = 'order_01M9WXK935EV1P6YBMXJ4Y9GW8'

function open(orderId: string) {
  return GET(new Request(`https://portal.test/api/shop/orders/${orderId}/supplier-pdf`), {
    params: Promise.resolve({ orderId }),
  })
}

describe('GET /api/shop/orders/[orderId]/supplier-pdf', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    guard.getSession.mockResolvedValue({ user: { id: 'user-1' } })
    guard.readProfile.mockResolvedValue({ onboardingCompletedAt: new Date() })
    guard.canManageOrganization.mockReturnValue(true)
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('serves the order PDF inline to an admin, never cached', async () => {
    service.readSupplierPdf.mockResolvedValue({
      name: 'IHP-order-10.pdf',
      content: Buffer.from('%PDF-1.7'),
    })
    const response = await open(ID)

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('application/pdf')
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(response.headers.get('content-disposition')).toBe(
      "inline; filename*=UTF-8''IHP-order-10.pdf",
    )
    expect(await response.text()).toBe('%PDF-1.7')
    expect(service.readSupplierPdf).toHaveBeenCalledWith(ID)
  })

  it('answers 401 signed out and 404 to a non-admin or a malformed id', async () => {
    guard.getSession.mockResolvedValueOnce(null)
    expect((await open(ID)).status).toBe(401)
    guard.canManageOrganization.mockReturnValueOnce(false)
    expect((await open(ID)).status).toBe(404)
    expect((await open('../admin')).status).toBe(404)
    expect(service.readSupplierPdf).not.toHaveBeenCalled()
  })

  it('passes on why an order is not ready, and 502 when the shop fails', async () => {
    service.readSupplierPdf.mockRejectedValueOnce(
      Object.assign(new Error('Pick a supplier before sending the order.'), { status: 400 }),
    )
    const refused = await open(ID)
    expect(refused.status).toBe(409)
    expect(await refused.json()).toEqual({ error: 'Pick a supplier before sending the order.' })

    service.readSupplierPdf.mockRejectedValueOnce(new Error('down'))
    expect((await open(ID)).status).toBe(502)
  })
})
