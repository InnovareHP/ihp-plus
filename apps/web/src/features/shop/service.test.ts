import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ProductFormValues } from './schema'

const medusa = vi.hoisted(() => ({
  client: { fetch: vi.fn() },
  admin: {
    product: { list: vi.fn(), retrieve: vi.fn(), create: vi.fn(), update: vi.fn() },
    productCategory: { list: vi.fn() },
    shippingProfile: { list: vi.fn() },
    upload: { create: vi.fn() },
  },
}))

vi.mock('@/lib/shop', () => ({ shop: medusa }))

const { ChoicesChangedError, createProduct, loadProduct, slugOf, updateProduct } =
  await import('./service')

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
