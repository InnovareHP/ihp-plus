import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_PRODUCT } from './schema'

const guard = vi.hoisted(() => ({
  requireOnboarded: vi.fn(async () => ({
    user: { id: 'user-1', name: 'Ana Cruz', email: 'ana@ihp.example' },
    profile: {},
  })),
  membershipOf: vi.fn(() => ({ organizationId: 'org-1' })),
  canManageOrganization: vi.fn(() => true),
}))
const config = vi.hoisted(() => ({ isShopConfigured: vi.fn(() => true) }))
const service = vi.hoisted(() => ({
  ChoicesChangedError: class extends Error {},
  deleteProduct: vi.fn(async (id: string) => ({ id })),
  createProduct: vi.fn(async () => ({ id: 'prod_new' })),
  updateProduct: vi.fn(async () => ({ id: 'prod_1' })),
  listProducts: vi.fn(async () => []),
  listCategories: vi.fn(async () => []),
  listOrders: vi.fn(async () => ({ rows: [], total: 0, pageCount: 1 })),
  uploadImages: vi.fn(async () => [{ url: 'http://shop.test/a.png' }]),
  OrderStateError: class extends Error {},
  capturePayment: vi.fn(async () => undefined),
  shipOrder: vi.fn(async () => undefined),
  markDelivered: vi.fn(async () => undefined),
  cancelOrder: vi.fn(async (): Promise<void> => undefined),
  assignSupplier: vi.fn(async (): Promise<void> => undefined),
  previewSupplierEmail: vi.fn(async () => ({ subject: 's', to: 't', cc: [], html: '', text: '' })),
  sendSupplierEmail: vi.fn(async (): Promise<void> => undefined),
}))

vi.mock('@/lib/auth-guard', () => guard)
vi.mock('@/lib/shop', () => config)
vi.mock('./service', () => service)

const {
  assignShopSupplier,
  cancelShopOrder,
  previewShopSupplierEmail,
  sendShopSupplierEmail,
  createShopProduct,
  deleteShopProduct,
  listShopOrders,
  listShopProducts,
  markShopOrderDelivered,
  shipShopOrder,
  updateShopProduct,
  uploadShopImages,
} = await import('./actions')

const VALID = {
  ...EMPTY_PRODUCT,
  title: 'Business cards',
  tiers: [{ min: 100, max: 1000, unitPrice: 0.5, unitPricePhp: 28 }],
}

beforeEach(() => {
  vi.clearAllMocks()
  guard.canManageOrganization.mockReturnValue(true)
  config.isShopConfigured.mockReturnValue(true)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('assignShopSupplier', () => {
  const SUPPLIER = '6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b'

  it('records the pick under the admin who made it, and clears it with null', async () => {
    await expect(assignShopSupplier('order_1', SUPPLIER)).resolves.toMatchObject({ ok: true })
    expect(service.assignSupplier).toHaveBeenCalledWith('order_1', SUPPLIER, 'Ana Cruz')
    await assignShopSupplier('order_1', null)
    expect(service.assignSupplier).toHaveBeenLastCalledWith('order_1', null, 'Ana Cruz')
  })

  it('refuses a bad order or supplier id, or a non-admin, before calling the shop', async () => {
    await expect(assignShopSupplier('../x', SUPPLIER)).resolves.toMatchObject({ ok: false })
    await expect(assignShopSupplier('order_1', 'nope')).resolves.toMatchObject({ ok: false })
    guard.canManageOrganization.mockReturnValue(false)
    await expect(assignShopSupplier('order_1', SUPPLIER)).resolves.toMatchObject({ ok: false })
    expect(service.assignSupplier).not.toHaveBeenCalled()
  })
})

describe('supplier email', () => {
  it('previews without a note and sends under the admin who sent it', async () => {
    await expect(previewShopSupplierEmail('order_1')).resolves.toMatchObject({ ok: true })
    expect(service.previewSupplierEmail).toHaveBeenCalledWith('order_1', '')
    await expect(sendShopSupplierEmail('order_1', { note: ' Friday ' })).resolves.toMatchObject({
      ok: true,
    })
    expect(service.sendSupplierEmail).toHaveBeenCalledWith('order_1', 'Friday', 'Ana Cruz')
  })

  it('refuses a bad order id, an overlong note or a non-admin before calling the shop', async () => {
    await expect(sendShopSupplierEmail('../x', { note: '' })).resolves.toMatchObject({ ok: false })
    await expect(
      sendShopSupplierEmail('order_1', { note: 'x'.repeat(2001) }),
    ).resolves.toMatchObject({ ok: false })
    guard.canManageOrganization.mockReturnValue(false)
    await expect(sendShopSupplierEmail('order_1', { note: '' })).resolves.toMatchObject({
      ok: false,
    })
    expect(service.sendSupplierEmail).not.toHaveBeenCalled()
  })
})

describe('shop actions', () => {
  it('only deletes a valid product as a connected shop admin', async () => {
    await expect(deleteShopProduct('prod_1/../orders')).resolves.toMatchObject({ ok: false })
    guard.canManageOrganization.mockReturnValue(false)
    await expect(deleteShopProduct('prod_1')).resolves.toMatchObject({ ok: false })
    expect(service.deleteProduct).not.toHaveBeenCalled()
    guard.canManageOrganization.mockReturnValue(true)
    await expect(deleteShopProduct('prod_1')).resolves.toEqual({ ok: true, data: { id: 'prod_1' } })
    expect(service.deleteProduct).toHaveBeenCalledWith('prod_1')
  })

  it('creates a valid product', async () => {
    await expect(createShopProduct(VALID)).resolves.toEqual({ ok: true, data: { id: 'prod_new' } })
    expect(service.createProduct).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Business cards' }),
    )
  })

  it('refuses someone who cannot manage the organization before touching the shop', async () => {
    guard.canManageOrganization.mockReturnValue(false)

    await expect(createShopProduct(VALID)).resolves.toEqual({
      ok: false,
      message: 'Only admins can manage the shop.',
    })
    await expect(listShopProducts()).resolves.toMatchObject({ ok: false })
    expect(service.createProduct).not.toHaveBeenCalled()
    expect(service.listProducts).not.toHaveBeenCalled()
  })

  it('says how to connect the shop when the portal has no key', async () => {
    config.isShopConfigured.mockReturnValue(false)

    const result = await listShopProducts()

    expect(result).toMatchObject({ ok: false })
    expect(!result.ok && result.message).toMatch(/SHOP_SECRET_KEY/)
  })

  it('lists orders only for an admin, reading a hand-edited query safely', async () => {
    await listShopOrders({ search: ' 1042 ', status: 'bogus', page: '-3' })
    expect(service.listOrders).toHaveBeenCalledWith({ search: '1042', status: 'all', page: 1 })

    guard.canManageOrganization.mockReturnValue(false)
    await expect(listShopOrders({})).resolves.toMatchObject({ ok: false })
    expect(service.listOrders).toHaveBeenCalledTimes(1)
  })

  it('rejects invalid input without calling the shop', async () => {
    await expect(createShopProduct({ ...VALID, title: ' ' })).resolves.toEqual({
      ok: false,
      message: 'Check the highlighted fields and try again.',
    })
    expect(service.createProduct).not.toHaveBeenCalled()
  })

  it('turns a shop failure into a plain sentence', async () => {
    service.updateProduct.mockRejectedValueOnce(new Error('ECONNREFUSED 127.0.0.1:9100'))

    await expect(updateShopProduct('prod_1', VALID)).resolves.toEqual({
      ok: false,
      message: 'Could not save the product in the shop.',
    })
  })

  it('passes on why the shop refused a product', async () => {
    service.createProduct.mockRejectedValueOnce(
      Object.assign(new Error('Variant prices must be positive.'), { status: 400 }),
    )

    await expect(createShopProduct(VALID)).resolves.toEqual({
      ok: false,
      message:
        'Could not create the product in the shop. The shop said: Variant prices must be positive.',
    })
  })

  it('says which key to set when the shop rejects the portal’s', async () => {
    service.listProducts.mockRejectedValueOnce(
      Object.assign(new Error('Unauthorized'), { status: 401 }),
    )

    const result = await listShopProducts()

    expect(!result.ok && result.message).toMatch(/sk_… key from pnpm shop:portal-key/)
  })

  it('passes on which choice no longer matches the product', async () => {
    service.updateProduct.mockRejectedValueOnce(
      new service.ChoicesChangedError('“Linen” is not one of this product’s choices.'),
    )

    await expect(updateShopProduct('prod_1', VALID)).resolves.toEqual({
      ok: false,
      message: '“Linen” is not one of this product’s choices.',
    })
  })

  it('reports a product deleted in the meantime', async () => {
    service.updateProduct.mockResolvedValueOnce(undefined as never)

    await expect(updateShopProduct('prod_gone', VALID)).resolves.toEqual({
      ok: false,
      message: 'That product no longer exists in the shop.',
    })
  })
})

describe('uploadShopImages', () => {
  function formWith(...files: File[]) {
    const form = new FormData()
    files.forEach((file) => form.append('images', file))
    return form
  }

  it('uploads images', async () => {
    const png = new File(['png'], 'front.png', { type: 'image/png' })

    await expect(uploadShopImages(formWith(png))).resolves.toEqual({
      ok: true,
      data: [{ url: 'http://shop.test/a.png' }],
    })
  })

  it('refuses a file that is not an image', async () => {
    const pdf = new File(['%PDF'], 'proof.pdf', { type: 'application/pdf' })

    const result = await uploadShopImages(formWith(pdf))

    expect(result).toEqual({
      ok: false,
      message: '“proof.pdf” must be a PNG, JPEG or WebP under 8 MB.',
    })
    expect(service.uploadImages).not.toHaveBeenCalled()
  })
})

describe('order actions', () => {
  it('ships with a valid tracking link and refuses a malformed one', async () => {
    const values = {
      trackingNumber: '1Z9',
      trackingUrl: 'https://ups.test/1Z9',
      carrier: '' as const,
    }
    await expect(shipShopOrder('order_1', values)).resolves.toEqual({ ok: true, data: undefined })
    expect(service.shipOrder).toHaveBeenCalledWith('order_1', values)

    const bad = await shipShopOrder('order_1', {
      trackingNumber: '1Z9',
      trackingUrl: 'ups',
      carrier: '',
    })
    expect(bad.ok).toBe(false)
  })

  it('refuses ids that are not Medusa ids before calling the shop', async () => {
    expect((await cancelShopOrder('../admin')).ok).toBe(false)
    expect((await markShopOrderDelivered('order_1', 'nope')).ok).toBe(false)
    expect(service.cancelOrder).not.toHaveBeenCalled()
    expect(service.markDelivered).not.toHaveBeenCalled()
  })

  it('passes the reason an order cannot change through to the admin', async () => {
    service.cancelOrder.mockRejectedValueOnce(
      new service.OrderStateError('A shipped order cannot be canceled.'),
    )
    await expect(cancelShopOrder('order_1')).resolves.toEqual({
      ok: false,
      message: 'A shipped order cannot be canceled.',
    })
  })

  it('refuses someone who cannot manage the organization', async () => {
    guard.canManageOrganization.mockReturnValue(false)
    expect((await cancelShopOrder('order_1')).ok).toBe(false)
    expect(service.cancelOrder).not.toHaveBeenCalled()
  })
})
