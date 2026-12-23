import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ProductFormValues } from './schema'

const medusa = vi.hoisted(() => ({
  client: { fetch: vi.fn() },
  admin: {
    product: {
      delete: vi.fn(),
      list: vi.fn(),
      retrieve: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    productCategory: { list: vi.fn() },
    shippingProfile: { list: vi.fn() },
    upload: { create: vi.fn() },
    order: {
      list: vi.fn(),
      retrieve: vi.fn(),
      createFulfillment: vi.fn(),
      createShipment: vi.fn(),
      markAsDelivered: vi.fn(),
      complete: vi.fn(),
      cancel: vi.fn(),
      cancelFulfillment: vi.fn(),
    },
    payment: { capture: vi.fn() },
    store: { list: vi.fn(), update: vi.fn() },
    shippingOption: { list: vi.fn(), update: vi.fn() },
  },
}))

vi.mock('@/lib/shop', () => ({ shop: medusa }))

const {
  cancelOrder,
  capturePayment,
  ChoicesChangedError,
  createProduct,
  deleteProduct,
  listOrders,
  loadOrder,
  loadShopSettings,
  loadProduct,
  markDelivered,
  OrderStateError,
  refundOrder,
  salesOverview,
  saveShopSettings,
  shipOrder,
  slugOf,
  updateProduct,
} = await import('./service')

const ORDER = {
  id: 'order_1',
  display_id: 1042,
  status: 'pending',
  payment_status: 'captured',
  fulfillment_status: 'not_fulfilled',
  email: 'ana@example.com',
  currency_code: 'php',
  total: 11200,
  // Medusa's subtotal counts shipping; item_subtotal is the lines alone.
  subtotal: 11200,
  item_subtotal: 11000,
  shipping_total: 200,
  tax_total: 0,
  discount_total: 0,
  created_at: '2026-11-20T03:00:00Z',
  items: [
    {
      id: 'item_1',
      title: 'Default',
      product_title: 'Business cards',
      variant_title: 'Default',
      quantity: 500,
      unit_price: 22,
      total: 11000,
      thumbnail: null,
      metadata: {
        design: {
          kind: 'request',
          files: [{ url: 'https://shop-api.test/static/logo.png', name: 'logo.png' }],
          brief: 'Navy background, white logo',
        },
      },
    },
  ],
  shipping_address: {
    first_name: 'Ana',
    last_name: 'Cruz',
    address_1: '12 Rizal St',
    city: 'Makati',
    postal_code: '1200',
    country_code: 'ph',
  },
  billing_address: null,
  shipping_methods: [{ name: 'Standard' }],
  payment_collections: [{ payments: [{ provider_id: 'pp_stripe_stripe' }] }],
  metadata: {
    proof: {
      status: 'approved',
      round: 1,
      files: [{ url: 'https://shop-api.test/static/proof.pdf', name: 'proof.pdf' }],
      sent_at: '2026-11-20T05:00:00Z',
      approved_at: '2026-11-20T06:00:00Z',
    },
  },
}

const VALUES: ProductFormValues = {
  title: 'Business cards',
  description: '',
  status: 'published',
  categoryId: 'pcat_cards',
  options: [
    {
      name: 'Paper',
      values: [
        { label: 'Matte', extra: 0, extraPhp: 0 },
        { label: 'Gloss', extra: 0.1, extraPhp: 5 },
      ],
    },
  ],
  tiers: [
    { min: 100, max: 249, unitPrice: 0.5, unitPricePhp: 28 },
    { min: 250, max: 1000, unitPrice: 0.4, unitPricePhp: 22 },
  ],
  images: [{ url: 'http://shop.test/static/front.png' }],
}

const STORED = {
  id: 'prod_1',
  title: 'Business cards',
  description: null,
  status: 'published',
  updated_at: '2026-11-19T10:00:00Z',
  metadata: null,
  categories: [{ id: 'pcat_cards', name: 'Business cards' }],
  images: [],
  options: [{ id: 'opt_paper', title: 'Paper', values: [{ value: 'Matte' }, { value: 'Gloss' }] }],
  variants: [
    {
      id: 'variant_matte',
      options: [{ option_id: 'opt_paper', value: 'Matte' }],
      prices: [
        { currency_code: 'usd', amount: 0.4, min_quantity: 250, max_quantity: 1000 },
        { currency_code: 'php', amount: 22, min_quantity: 250, max_quantity: 1000 },
        { currency_code: 'usd', amount: 0.5, min_quantity: 100, max_quantity: 249 },
        { currency_code: 'php', amount: 28, min_quantity: 100, max_quantity: 249 },
      ],
    },
    {
      id: 'variant_gloss',
      options: [{ option_id: 'opt_paper', value: 'Gloss' }],
      prices: [{ currency_code: 'usd', amount: 0.6, min_quantity: 100, max_quantity: 249 }],
    },
  ],
}

it('requires Medusa to confirm deletion of the selected product', async () => {
  medusa.admin.product.delete.mockResolvedValueOnce({ id: 'prod_1', deleted: true })
  await expect(deleteProduct('prod_1')).resolves.toEqual({ id: 'prod_1' })
  expect(medusa.admin.product.delete).toHaveBeenCalledWith('prod_1')
  medusa.admin.product.delete.mockResolvedValueOnce({ id: 'prod_2', deleted: false })
  await expect(deleteProduct('prod_2')).rejects.toThrow(/not confirmed/)
})

beforeEach(() => {
  vi.clearAllMocks()
  medusa.client.fetch.mockResolvedValue({ stores: [{ default_sales_channel_id: 'sc_web' }] })
  medusa.admin.shippingProfile.list.mockResolvedValue({ shipping_profiles: [{ id: 'sp_default' }] })
  medusa.admin.product.create.mockResolvedValue({ product: { id: 'prod_new' } })
  medusa.admin.product.list.mockResolvedValue({ products: [] })
  medusa.admin.product.retrieve.mockResolvedValue({ product: STORED })
})

describe('createProduct', () => {
  it('puts the product on the storefront’s channel with one priced variant per choice', async () => {
    await expect(createProduct(VALUES)).resolves.toEqual({ id: 'prod_new' })

    const body = medusa.admin.product.create.mock.calls[0]?.[0]
    expect(body).toMatchObject({
      title: 'Business cards',
      status: 'published',
      categories: [{ id: 'pcat_cards' }],
      thumbnail: 'http://shop.test/static/front.png',
      options: [{ title: 'Paper', values: ['Matte', 'Gloss'] }],
      sales_channels: [{ id: 'sc_web' }],
      shipping_profile_id: 'sp_default',
      metadata: { ihp_pricing: { options: VALUES.options, tiers: VALUES.tiers } },
    })
    expect(body.variants).toHaveLength(2)
    expect(body.variants[1]).toMatchObject({
      title: 'Gloss',
      options: { Paper: 'Gloss' },
      manage_inventory: false,
    })
    expect(body.variants[1].prices.map((price: { amount: number }) => price.amount)).toEqual([
      0.6, 33, 0.5, 27,
    ])
    expect(body.handle).toBe('business-cards')
  })

  it('gives a second product with the same name the next free handle', async () => {
    medusa.admin.product.list.mockResolvedValue({
      products: [{ handle: 'business-cards' }, { handle: 'business-cards-2' }],
    })

    await createProduct(VALUES)

    expect(medusa.admin.product.create.mock.calls[0]?.[0].handle).toBe('business-cards-3')
  })
})

describe('slugOf', () => {
  it('makes a URL-safe handle from any title', () => {
    expect(slugOf('Flyers — A5 (Gloss) ')).toBe('flyers-a5-gloss')
    expect(slugOf('Café menus')).toBe('cafe-menus')
    expect(slugOf('名刺')).toBe('product')
  })
})

describe('updateProduct', () => {
  it('reprices the stored variants that match each choice', async () => {
    await updateProduct('prod_1', VALUES)

    const [id, body] = medusa.admin.product.update.mock.calls[0] ?? []
    expect(id).toBe('prod_1')
    expect(body.variants.map((variant: { id: string }) => variant.id)).toEqual([
      'variant_matte',
      'variant_gloss',
    ])
    expect(body.variants[1].prices[0]).toEqual({
      currency_code: 'usd',
      amount: 0.6,
      min_quantity: 1,
      max_quantity: 249,
    })
  })

  it('refuses a choice the product does not have rather than dropping its prices', async () => {
    const changed = {
      ...VALUES,
      options: [{ name: 'Paper', values: [{ label: 'Linen', extra: 0, extraPhp: 0 }] }],
    }

    await expect(updateProduct('prod_1', changed)).rejects.toBeInstanceOf(ChoicesChangedError)
    expect(medusa.admin.product.update).not.toHaveBeenCalled()
  })

  it('reports a product that no longer exists', async () => {
    medusa.admin.product.retrieve.mockRejectedValue(
      Object.assign(new Error('gone'), { status: 404 }),
    )

    await expect(updateProduct('prod_gone', VALUES)).resolves.toBeUndefined()
  })
})

describe('loadProduct', () => {
  it('reopens the prices exactly as the portal stored them', async () => {
    medusa.admin.product.retrieve.mockResolvedValue({
      product: {
        ...STORED,
        metadata: { ihp_pricing: { options: VALUES.options, tiers: VALUES.tiers } },
      },
    })

    const product = await loadProduct('prod_1')

    expect(product?.pricedInPortal).toBe(true)
    expect(product?.values.options).toEqual(VALUES.options)
    expect(product?.values.tiers).toEqual(VALUES.tiers)
  })

  it('reads the bands off the first variant for a product priced elsewhere', async () => {
    const product = await loadProduct('prod_1')

    expect(product?.pricedInPortal).toBe(false)
    expect(product?.values.tiers).toEqual(VALUES.tiers)
    expect(product?.values.options).toEqual([
      {
        name: 'Paper',
        values: [
          { label: 'Matte', extra: 0, extraPhp: 0 },
          { label: 'Gloss', extra: 0, extraPhp: 0 },
        ],
      },
    ])
  })

  it('reopens a product priced before pesos with ₱0, for the form to ask for', async () => {
    medusa.admin.product.retrieve.mockResolvedValue({
      product: {
        ...STORED,
        metadata: {
          ihp_pricing: {
            options: [{ name: 'Paper', values: [{ label: 'Matte', extra: 0 }] }],
            tiers: [{ min: 100, max: 1000, unitPrice: 0.5 }],
          },
        },
      },
    })

    const product = await loadProduct('prod_1')

    expect(product?.pricedInPortal).toBe(true)
    expect(product?.values.tiers).toEqual([
      { min: 100, max: 1000, unitPrice: 0.5, unitPricePhp: 0 },
    ])
    expect(product?.values.options[0]?.values).toEqual([{ label: 'Matte', extra: 0, extraPhp: 0 }])
  })
})

describe('listOrders', () => {
  it('searches by order number, filters by status and pages newest first', async () => {
    medusa.admin.order.list.mockResolvedValue({ orders: [ORDER], count: 60 })

    const page = await listOrders({ search: '#1042', status: 'pending', page: 3 })

    expect(medusa.admin.order.list).toHaveBeenCalledWith(
      expect.objectContaining({
        q: '1042',
        status: 'pending',
        offset: 50,
        limit: 25,
        order: '-created_at',
      }),
    )
    expect(page.total).toBe(60)
    expect(page.pageCount).toBe(3)
    expect(page.rows[0]).toMatchObject({
      displayId: 1042,
      customer: 'Ana Cruz',
      email: 'ana@example.com',
      paymentStatus: 'captured',
      itemCount: 500,
      currency: 'php',
    })
  })

  it('asks for every order when nothing is filtered', async () => {
    medusa.admin.order.list.mockResolvedValue({ orders: [], count: 0 })

    await listOrders({ search: '', status: 'all', page: 1 })

    const params = medusa.admin.order.list.mock.calls[0]?.[0]
    expect(params).not.toHaveProperty('q')
    expect(params).not.toHaveProperty('status')
  })
})

describe('loadOrder', () => {
  it('reads the lines, totals and addresses an admin checks an order by', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({ order: ORDER })

    const order = await loadOrder('order_1')

    expect(order?.items).toEqual([
      {
        id: 'item_1',
        title: 'Business cards',
        choices: null,
        design: {
          kind: 'request',
          files: [{ url: 'https://shop-api.test/static/logo.png', name: 'logo.png' }],
          brief: 'Navy background, white logo',
        },
        quantity: 500,
        unitPrice: 22,
        total: 11000,
        thumbnail: null,
      },
    ])
    expect(order?.shippingAddress).toEqual({
      name: 'Ana Cruz',
      company: null,
      lines: ['12 Rizal St', 'Makati, 1200', 'PH'],
      phone: null,
    })
    expect(order?.billingAddress).toBeNull()
    expect(order?.subtotal).toBe(11000)
    expect(order?.shippingTotal).toBe(200)
    expect(order?.shippingMethod).toBe('Standard')
    expect(order?.paymentProvider).toBe('pp_stripe_stripe')
  })

  it('reports an order that does not exist', async () => {
    medusa.admin.order.retrieve.mockRejectedValue(Object.assign(new Error('gone'), { status: 404 }))

    await expect(loadOrder('order_gone')).resolves.toBeUndefined()
  })
})

describe('refunds', () => {
  it('sums what was captured and refunded across live payments', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({
      order: {
        ...ORDER,
        payment_collections: [
          {
            payments: [
              {
                id: 'pay_1',
                provider_id: 'pp_stripe_stripe',
                captures: [{ amount: 100 }, { amount: 10.1 }],
                refunds: [{ amount: 20.05 }],
              },
              {
                id: 'pay_old',
                provider_id: 'pp_stripe_stripe',
                canceled_at: '2026-12-01',
                captures: [{ amount: 999 }],
              },
            ],
          },
        ],
      },
    })

    expect((await loadOrder('order_1'))?.refunds).toEqual({
      captured: 110.1,
      refunded: 20.05,
      refundable: 90.05,
      byInvoice: false,
    })
  })

  it('has nothing to refund before a payment is captured', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({
      order: { ...ORDER, payment_collections: [{ payments: [{ id: 'p', provider_id: 'x' }] }] },
    })
    expect((await loadOrder('order_1'))?.refunds).toBeNull()
  })

  it('asks the shop to refund with the amount, note and attempt key', async () => {
    await refundOrder('order_1', { amount: 12.5, note: 'Late' }, 'key-12345678')
    expect(medusa.client.fetch).toHaveBeenLastCalledWith('/admin/orders/order_1/refund', {
      method: 'POST',
      body: { amount: 12.5, note: 'Late', idempotency_key: 'key-12345678' },
    })
  })
})

describe('fulfillment badge', () => {
  const FEE = {
    id: 'fee_1',
    title: 'Design service',
    quantity: 1,
    unit_price: 50,
    requires_shipping: false,
  }
  const fee = {
    id: 'ful_fee',
    created_at: '2026-11-21T00:00:00Z',
    canceled_at: null,
    delivered_at: '2026-11-21T00:00:00Z',
    shipped_at: null,
    items: [{ line_item_id: 'fee_1', quantity: 1 }],
  }
  const parcel = (shipped: boolean, delivered: boolean, quantity = 500) => ({
    id: 'ful_1',
    created_at: '2026-11-21T00:00:00Z',
    canceled_at: null,
    shipped_at: shipped ? '2026-11-21T01:00:00Z' : null,
    delivered_at: delivered ? '2026-11-23T01:00:00Z' : null,
    items: [{ line_item_id: 'item_1', quantity }],
  })
  const proof = ORDER.metadata.proof
  const stageOf = async (order: Record<string, unknown>) => {
    medusa.admin.order.retrieve.mockResolvedValue({ order: { ...ORDER, ...order } })
    return (await loadOrder('order_1'))?.fulfillmentStatus
  }

  it('reads shipped, not partly delivered, when only the design fee has closed out', async () => {
    const items = [...ORDER.items, FEE]
    expect(
      await stageOf({
        items,
        fulfillment_status: 'partially_delivered',
        fulfillments: [fee, parcel(true, false)],
      }),
    ).toBe('shipped')
    expect(await stageOf({ items, fulfillments: [fee, parcel(true, true)] })).toBe('delivered')
    expect(await stageOf({ items, fulfillments: [fee, parcel(true, false, 200)] })).toBe(
      'partially_shipped',
    )
    expect(await stageOf({ items, fulfillments: [fee, parcel(false, false)] })).toBe('fulfilled')
  })

  it('follows the proof until something is packed', async () => {
    expect(await stageOf({ metadata: null, fulfillments: [] })).toBe('needs_proof')
    expect(
      await stageOf({ metadata: { proof: { ...proof, status: 'sent' } }, fulfillments: [] }),
    ).toBe('proof_sent')
    expect(
      await stageOf({ metadata: { proof: { ...proof, status: 'changes' } }, fulfillments: [] }),
    ).toBe('proof_changes')
    expect(await stageOf({ fulfillments: [] })).toBe('not_fulfilled')
    expect(
      await stageOf({
        metadata: { proof: { ...proof, printing_at: '2026-11-20T07:00:00Z' } },
        fulfillments: [],
      }),
    ).toBe('printing')
  })

  it('reads processing once a supplier is picked and sent once the order went out, until printing', async () => {
    const supplier = {
      id: 's1',
      name: 'ABC Prints',
      email: 'orders@abc.example',
      picked_at: '2026-12-22T00:00:00Z',
      picked_by: 'Ana',
    }
    expect(await stageOf({ metadata: { proof, supplier }, fulfillments: [] })).toBe('processing')
    const sent = { ...supplier, sent_at: '2026-12-23T00:00:00Z' }
    expect(await stageOf({ metadata: { proof, supplier: sent }, fulfillments: [] })).toBe(
      'sent_to_supplier',
    )
    expect(
      await stageOf({
        metadata: { proof: { ...proof, printing_at: '2026-12-24T00:00:00Z' }, supplier: sent },
        fulfillments: [],
      }),
    ).toBe('printing')
  })

  it('marks a canceled order canceled, not still to print', async () => {
    expect(await stageOf({ status: 'canceled', fulfillments: [] })).toBe('canceled')
  })
})

describe('order fulfillment', () => {
  const SHIPPED = {
    id: 'ful_1',
    created_at: '2026-11-21T00:00:00Z',
    shipped_at: '2026-11-21T01:00:00Z' as string | null,
    delivered_at: null,
    canceled_at: null as string | null,
    labels: [{ tracking_number: '1Z9', tracking_url: 'https://ups.test/1Z9' }],
    items: [{ line_item_id: 'item_1', quantity: 500 }],
  }
  const PACKED = { ...SHIPPED, shipped_at: null, labels: [] }
  const fulfilled = (quantity: number) =>
    ORDER.items.map((item) => ({ ...item, detail: { fulfilled_quantity: quantity } }))

  it('packs the remaining units, then ships them with the tracking number', async () => {
    medusa.admin.order.retrieve
      .mockResolvedValueOnce({ order: { ...ORDER, items: fulfilled(0), fulfillments: [] } })
      .mockResolvedValueOnce({ order: { ...ORDER, fulfillments: [PACKED] } })

    await shipOrder('order_1', {
      trackingNumber: '1Z9',
      trackingUrl: 'https://ups.test/1Z9',
      carrier: '',
    })

    expect(medusa.admin.order.createFulfillment).toHaveBeenCalledWith('order_1', {
      items: [{ id: 'item_1', quantity: 500 }],
    })
    expect(medusa.admin.order.createShipment).toHaveBeenCalledWith('order_1', 'ful_1', {
      items: [{ id: 'item_1', quantity: 500 }],
      labels: [{ tracking_number: '1Z9', tracking_url: 'https://ups.test/1Z9', label_url: '' }],
    })
  })

  it('gives a DHL parcel its DHL tracking link so the shop can follow it', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({
      order: { ...ORDER, items: fulfilled(500), fulfillments: [PACKED] },
    })

    await shipOrder('order_1', { trackingNumber: 'JD0001', trackingUrl: '', carrier: 'dhl' })

    expect(medusa.admin.order.createShipment).toHaveBeenCalledWith('order_1', 'ful_1', {
      items: [{ id: 'item_1', quantity: 500 }],
      labels: [
        {
          tracking_number: 'JD0001',
          tracking_url: 'https://www.dhl.com/global-en/home/tracking.html?tracking-id=JD0001',
          label_url: '',
        },
      ],
    })
  })

  it('gives a FedEx parcel its FedEx tracking link', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({
      order: { ...ORDER, items: fulfilled(500), fulfillments: [PACKED] },
    })

    await shipOrder('order_1', { trackingNumber: '7946', trackingUrl: '', carrier: 'fedex' })

    expect(medusa.admin.order.createShipment).toHaveBeenCalledWith('order_1', 'ful_1', {
      items: [{ id: 'item_1', quantity: 500 }],
      labels: [
        {
          tracking_number: '7946',
          tracking_url: 'https://www.fedex.com/fedextrack/?trknbr=7946',
          label_url: '',
        },
      ],
    })
  })

  it('closes out the design-service fee on its own before shipping the printed items', async () => {
    const FEE = {
      id: 'fee_1',
      title: 'Design service',
      quantity: 1,
      unit_price: 50,
      requires_shipping: false,
      detail: { fulfilled_quantity: 0 },
    }
    const SERVICE = { ...PACKED, id: 'ful_fee', requires_shipping: false, items: [] }
    medusa.admin.order.retrieve
      .mockResolvedValueOnce({
        order: { ...ORDER, items: [...fulfilled(0), FEE], fulfillments: [] },
      })
      .mockResolvedValueOnce({ order: { ...ORDER, fulfillments: [SERVICE] } })
      .mockResolvedValueOnce({ order: { ...ORDER, fulfillments: [SERVICE, PACKED] } })

    await shipOrder('order_1', { trackingNumber: '', trackingUrl: '', carrier: '' })

    expect(medusa.admin.order.createFulfillment).toHaveBeenNthCalledWith(1, 'order_1', {
      items: [{ id: 'fee_1', quantity: 1 }],
    })
    expect(medusa.admin.order.markAsDelivered).toHaveBeenCalledWith('order_1', 'ful_fee')
    expect(medusa.admin.order.createFulfillment).toHaveBeenNthCalledWith(2, 'order_1', {
      items: [{ id: 'item_1', quantity: 500 }],
    })
    expect(medusa.admin.order.createShipment).toHaveBeenCalledWith('order_1', 'ful_1', {
      items: [{ id: 'item_1', quantity: 500 }],
      labels: [],
    })
  })

  it('ships a packed fulfillment left by a failed attempt instead of packing again', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({
      order: { ...ORDER, items: fulfilled(500), fulfillments: [PACKED] },
    })

    await shipOrder('order_1', { trackingNumber: '', trackingUrl: '', carrier: '' })

    expect(medusa.admin.order.createFulfillment).not.toHaveBeenCalled()
    expect(medusa.admin.order.createShipment).toHaveBeenCalledWith('order_1', 'ful_1', {
      items: [{ id: 'item_1', quantity: 500 }],
      labels: [],
    })
  })

  it('refuses to ship until the customer has approved the proof', async () => {
    const proof = { ...ORDER.metadata.proof, status: 'sent', approved_at: undefined }
    medusa.admin.order.retrieve.mockResolvedValue({
      order: { ...ORDER, items: fulfilled(0), fulfillments: [], metadata: { proof } },
    })

    await expect(
      shipOrder('order_1', { trackingNumber: '', trackingUrl: '', carrier: '' }),
    ).rejects.toThrow('The customer has not approved the proof yet')
    expect(medusa.admin.order.createFulfillment).not.toHaveBeenCalled()
    expect(medusa.admin.order.createShipment).not.toHaveBeenCalled()
  })

  it('refuses to ship an order that never had a proof sent', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({
      order: { ...ORDER, items: fulfilled(0), fulfillments: [], metadata: null },
    })

    await expect(
      shipOrder('order_1', { trackingNumber: '', trackingUrl: '', carrier: '' }),
    ).rejects.toThrow(OrderStateError)
    expect(medusa.admin.order.createFulfillment).not.toHaveBeenCalled()
  })

  it('refuses to ship an order with nothing left to ship', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({
      order: { ...ORDER, items: fulfilled(500), fulfillments: [SHIPPED] },
    })

    await expect(
      shipOrder('order_1', { trackingNumber: '', trackingUrl: '', carrier: '' }),
    ).rejects.toThrow(OrderStateError)
  })

  it('marks a shipment delivered and completes the order once all of it is delivered', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({
      order: { ...ORDER, items: fulfilled(500), fulfillments: [SHIPPED] },
    })

    await markDelivered('order_1', 'ful_1')

    expect(medusa.admin.order.markAsDelivered).toHaveBeenCalledWith('order_1', 'ful_1')
    expect(medusa.admin.order.complete).toHaveBeenCalledWith('order_1', {})
  })

  it('refuses to cancel a shipped order', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({ order: { ...ORDER, fulfillments: [SHIPPED] } })

    await expect(cancelOrder('order_1')).rejects.toThrow('A shipped order cannot be canceled.')
    expect(medusa.admin.order.cancel).not.toHaveBeenCalled()
  })

  it('cancels a packed fulfillment before canceling the order', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({ order: { ...ORDER, fulfillments: [PACKED] } })

    await cancelOrder('order_1')

    expect(medusa.admin.order.cancelFulfillment).toHaveBeenCalledWith('order_1', 'ful_1', {})
    expect(medusa.admin.order.cancel).toHaveBeenCalledWith('order_1')
  })

  it('captures an authorized payment and refuses when none is waiting', async () => {
    medusa.admin.order.retrieve.mockResolvedValueOnce({
      order: {
        ...ORDER,
        payment_status: 'authorized',
        payment_collections: [{ payments: [{ id: 'pay_1', provider_id: 'pp_system_default' }] }],
      },
    })
    await capturePayment('order_1')
    expect(medusa.admin.payment.capture).toHaveBeenCalledWith('pay_1', {})

    medusa.admin.order.retrieve.mockResolvedValueOnce({ order: ORDER })
    await expect(capturePayment('order_1')).rejects.toThrow(OrderStateError)
  })

  it('loads live shipments with their tracking and what is left to ship', async () => {
    medusa.admin.order.retrieve.mockResolvedValue({
      order: {
        ...ORDER,
        items: fulfilled(500),
        fulfillments: [SHIPPED, { ...SHIPPED, id: 'ful_0', canceled_at: '2026-11-20T05:00:00Z' }],
      },
    })

    const order = await loadOrder('order_1')

    expect(order?.unfulfilledCount).toBe(0)
    expect(order?.fulfillments).toEqual([
      {
        id: 'ful_1',
        createdAt: SHIPPED.created_at,
        shippedAt: SHIPPED.shipped_at,
        deliveredAt: null,
        tracking: [{ number: '1Z9', url: 'https://ups.test/1Z9' }],
        carrierStatus: null,
      },
    ])
  })

  it("reads the shop's latest carrier scan off the shipment, ignoring junk", async () => {
    const status = {
      carrier: 'fedex',
      code: 'transit',
      description: 'Arrived at sort facility',
      location: 'MANILA',
      checked_at: '2026-12-10T04:00:00Z',
    }
    medusa.admin.order.retrieve.mockResolvedValue({
      order: {
        ...ORDER,
        items: fulfilled(500),
        fulfillments: [
          { ...SHIPPED, metadata: { carrier_status: status } },
          { ...SHIPPED, id: 'ful_2', metadata: { carrier_status: { code: 'lost' } } },
        ],
      },
    })

    const order = await loadOrder('order_1')

    expect(order?.fulfillments.map((f) => f.carrierStatus)).toEqual([status, null])
  })
})

describe('salesOverview', () => {
  it('sums US orders, skips canceled ones, and ranks products without the design fee', async () => {
    const line = (title: string, quantity: number, total: number, ships = true) => ({
      title,
      product_title: title,
      quantity,
      total,
      requires_shipping: ships,
    })
    medusa.admin.order.list.mockResolvedValueOnce({
      orders: [
        {
          id: 'o1',
          status: 'pending',
          currency_code: 'usd',
          total: 115,
          items: [line('Flyer', 200, 50), line('Design service', 1, 50, false)],
        },
        {
          id: 'o2',
          status: 'completed',
          currency_code: 'usd',
          total: 85,
          items: [line('Pens', 100, 70)],
        },
        {
          id: 'o3',
          status: 'canceled',
          currency_code: 'usd',
          total: 500,
          items: [line('Pens', 1000, 500)],
        },
        {
          id: 'o4',
          status: 'pending',
          currency_code: 'php',
          total: 9000,
          items: [line('Flyer', 100, 9000)],
        },
      ],
    })

    const overview = await salesOverview(30)

    expect(overview).toMatchObject({ days: 30, orders: 2, revenue: 200, averageOrder: 100 })
    expect(overview.topProducts).toEqual([
      { title: 'Pens', units: 100, revenue: 70 },
      { title: 'Flyer', units: 200, revenue: 50 },
    ])
  })
})

describe('shop settings', () => {
  const options = (standard: object, rush: object) => ({
    shipping_options: [
      { id: 'so_std', provider_id: 'ihp-shipping_ihp', type: { code: 'standard' }, data: standard },
      { id: 'so_rush', provider_id: 'ihp-shipping_ihp', type: { code: 'rush' }, data: rush },
    ],
  })

  beforeEach(() => {
    medusa.admin.store.list.mockResolvedValue({ stores: [{ id: 'store_1', metadata: {} }] })
  })

  it('shows the original delivery days until staff save their own', async () => {
    medusa.admin.shippingOption.list.mockResolvedValue(
      options({ amount: 15, free_over: 100 }, { amount: 35, free_over: null }),
    )
    expect(await loadShopSettings()).toMatchObject({
      standardDaysMin: 5,
      standardDaysMax: 7,
      rushDaysMin: 2,
      rushDaysMax: 3,
    })
  })

  it('saves the delivery days without losing the per-kg charge', async () => {
    medusa.admin.shippingOption.list.mockResolvedValue(
      options({ amount: 15, per_kg: 3 }, { amount: 35, per_kg: 3 }),
    )
    await saveShopSettings({
      designFee: 50,
      standardRate: 15,
      standardDaysMin: 4,
      standardDaysMax: 6,
      freeOver: 100,
      rushRate: 35,
      rushDaysMin: 1,
      rushDaysMax: 2,
    })
    expect(medusa.admin.shippingOption.update).toHaveBeenCalledWith('so_std', {
      data: { amount: 15, per_kg: 3, free_over: 100, days_min: 4, days_max: 6 },
    })
    expect(medusa.admin.shippingOption.update).toHaveBeenCalledWith('so_rush', {
      data: { amount: 35, per_kg: 3, free_over: null, days_min: 1, days_max: 2 },
    })
  })
})
