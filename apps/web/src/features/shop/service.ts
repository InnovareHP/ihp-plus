import { shop } from '@/lib/shop'
import { choiceKey, DEFAULT_OPTION, variantsFor } from './pricing'
import {
  DEFAULT_DELIVERY_DAYS,
  ORDER_PAGE_SIZE,
  orderDesignSchema,
  pricingMetadataSchema,
  type CategoryOption,
  type OrderAddress,
  type OrderDetail,
  type OrderRefunds,
  orderProofSchema,
  orderSupplierSchema,
  type SupplierEmailPreview,
  carrierStatusSchema,
  type OrderPage,
  type OrderQuery,
  type OrderRow,
  type PriceTier,
  type ProductDetail,
  type ProductFormValues,
  type RefundFormValues,
  type ProductOption,
  type ProductRow,
  type ShipOrderValues,
  type ShopSettingsValues,
  type DiscountFormValues,
  type DiscountRow,
  type SalesOverview,
  type BusinessCustomer,
} from './schema'

// The SDK's response types live in @medusajs/types, which is kept out of this workspace, so the
// few fields read here are declared by hand.
interface MedusaOption {
  id: string
  title: string
  values?: { value: string }[]
}

interface MedusaVariant {
  id: string
  options?: { option_id?: string | null; value: string }[] | null
  prices?: {
    currency_code: string
    amount: number
    min_quantity?: number | null
    max_quantity?: number | null
  }[]
}

interface MedusaProduct {
  id: string
  title: string
  description?: string | null
  status: ProductRow['status']
  thumbnail?: string | null
  updated_at: string
  metadata?: Record<string, unknown> | null
  categories?: { id: string; name: string }[] | null
  images?: { url: string }[] | null
  options?: MedusaOption[] | null
  variants?: MedusaVariant[] | null
}

const PRICING_KEY = 'ihp_pricing'

const LIST_FIELDS = 'id,title,status,thumbnail,updated_at,metadata,*categories,variants.id'
const DETAIL_FIELDS =
  'id,title,description,status,metadata,*categories,*images,*options,*options.values,*variants,*variants.options,*variants.prices'

function pricingOf(product: MedusaProduct) {
  const parsed = pricingMetadataSchema.safeParse(product.metadata?.[PRICING_KEY])
  return parsed.success ? parsed.data : undefined
}

function rowOf(product: MedusaProduct): ProductRow {
  return {
    id: product.id,
    title: product.title,
    status: product.status,
    category: product.categories?.[0]?.name ?? null,
    variantCount: product.variants?.length ?? 0,
    fromPrice: pricingOf(product)?.tiers[0]?.unitPrice ?? null,
    thumbnail: product.thumbnail ?? null,
    updatedAt: product.updated_at,
  }
}

// shortcut: one page of 100 products, newest first; page server-side once the catalog outgrows it.
export async function listProducts(): Promise<ProductRow[]> {
  const { products } = (await shop.admin.product.list({
    limit: 100,
    order: '-updated_at',
    fields: LIST_FIELDS,
  })) as { products: MedusaProduct[] }
  return products.map(rowOf)
}

export async function listCategories(): Promise<CategoryOption[]> {
  const { product_categories } = (await shop.admin.productCategory.list({
    limit: 100,
    fields: 'id,name',
  })) as { product_categories: CategoryOption[] }
  return product_categories.map(({ id, name }) => ({ id, name }))
}

async function retrieve(productId: string) {
  try {
    const { product } = (await shop.admin.product.retrieve(productId, {
      fields: DETAIL_FIELDS,
    })) as { product: MedusaProduct }
    return product
  } catch (error) {
    if ((error as { status?: number }).status === 404) return undefined
    throw error
  }
}

// A product made outside the portal has no stored pricing, so its bands come off the first variant.
function readPricing(product: MedusaProduct): { options: ProductOption[]; tiers: PriceTier[] } {
  const options = (product.options ?? [])
    .filter((option) => option.title !== DEFAULT_OPTION.name)
    .map((option) => ({
      name: option.title,
      values: (option.values ?? []).map((value) => ({
        label: value.value,
        extra: 0,
        extraPhp: 0,
      })),
    }))
  const prices = product.variants?.[0]?.prices ?? []
  const tiers = prices
    .filter((price) => price.currency_code === 'usd')
    .sort((a, b) => (a.min_quantity ?? 0) - (b.min_quantity ?? 0))
    .map((price) => ({
      min: price.min_quantity ?? 1,
      max: price.max_quantity ?? price.min_quantity ?? 1,
      unitPrice: price.amount,
      unitPricePhp:
        prices.find(
          (peso) => peso.currency_code === 'php' && peso.min_quantity === price.min_quantity,
        )?.amount ?? 0,
    }))
  return { options, tiers }
}

export async function loadProduct(productId: string): Promise<ProductDetail | undefined> {
  const product = await retrieve(productId)
  if (!product) return undefined

  const stored = pricingOf(product)
  const pricing = stored ?? readPricing(product)
  return {
    id: product.id,
    pricedInPortal: Boolean(stored),
    values: {
      title: product.title,
      description: product.description ?? '',
      status: product.status === 'published' ? 'published' : 'draft',
      categoryId: product.categories?.[0]?.id ?? '',
      options: pricing.options,
      tiers: pricing.tiers,
      images: (product.images ?? []).map(({ url }) => ({ url })),
    },
  }
}

// A new product joins the storefront's sales channel and ships on the default profile.
async function storeDefaults() {
  const [{ stores }, { shipping_profiles }] = (await Promise.all([
    shop.client.fetch('/admin/stores', { query: { fields: 'id,default_sales_channel_id' } }),
    shop.admin.shippingProfile.list({ type: 'default', fields: 'id' }),
  ])) as [
    { stores: { default_sales_channel_id?: string | null }[] },
    { shipping_profiles: { id: string }[] },
  ]
  return {
    salesChannelId: stores[0]?.default_sales_channel_id ?? undefined,
    shippingProfileId: shipping_profiles[0]?.id,
  }
}

function sharedFields(values: ProductFormValues) {
  return {
    title: values.title,
    description: values.description || null,
    status: values.status,
    categories: values.categoryId ? [{ id: values.categoryId }] : [],
    images: values.images,
    thumbnail: values.images[0]?.url ?? null,
    metadata: { [PRICING_KEY]: { options: values.options, tiers: values.tiers } },
  }
}

export function slugOf(title: string) {
  const slug = title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
  return slug || 'product'
}

// Medusa derives the handle from the title and refuses a duplicate, so a second "Business cards"
// gets "business-cards-2" instead of failing.
async function uniqueHandle(title: string) {
  const base = slugOf(title)
  const candidates = [base, ...Array.from({ length: 19 }, (_, index) => `${base}-${index + 2}`)]
  const { products } = (await shop.admin.product.list({
    handle: candidates,
    limit: candidates.length,
    fields: 'handle',
  })) as { products: { handle: string }[] }
  const taken = new Set(products.map((product) => product.handle))
  return candidates.find((handle) => !taken.has(handle)) ?? `${base}-${Date.now().toString(36)}`
}

export async function createProduct(values: ProductFormValues) {
  const [{ salesChannelId, shippingProfileId }, handle] = await Promise.all([
    storeDefaults(),
    uniqueHandle(values.title),
  ])
  const options = values.options.length ? values.options : [DEFAULT_OPTION]
  const { product } = (await shop.admin.product.create({
    ...sharedFields(values),
    handle,
    options: options.map((option) => ({
      title: option.name,
      values: option.values.map((value) => value.label),
    })),
    variants: variantsFor(values.options, values.tiers).map((variant) => ({
      ...variant,
      // Printed to order, so there is no stock to count.
      manage_inventory: false,
    })),
    sales_channels: salesChannelId ? [{ id: salesChannelId }] : undefined,
    shipping_profile_id: shippingProfileId,
  })) as { product: MedusaProduct }
  return { id: product.id }
}

export async function deleteProduct(productId: string) {
  const result = await shop.admin.product.delete(productId)
  if (!result.deleted || result.id !== productId)
    throw new Error('Product deletion was not confirmed.')
  return { id: result.id }
}

export class ChoicesChangedError extends Error {}

// Options are fixed once a product exists, so every planned variant must match a stored one.
export async function updateProduct(productId: string, values: ProductFormValues) {
  const product = await retrieve(productId)
  if (!product) return undefined

  const titles = new Map((product.options ?? []).map((option) => [option.id, option.title]))
  const stored = new Map(
    (product.variants ?? []).map((variant) => [
      choiceKey(
        Object.fromEntries(
          (variant.options ?? []).map((choice) => [
            titles.get(choice.option_id ?? '') ?? '',
            choice.value,
          ]),
        ),
      ),
      variant.id,
    ]),
  )

  const variants = variantsFor(values.options, values.tiers).map((variant) => {
    const id = stored.get(choiceKey(variant.options))
    if (!id)
      throw new ChoicesChangedError(`“${variant.title}” is not one of this product’s choices.`)
    return { id, prices: variant.prices }
  })

  await shop.admin.product.update(productId, { ...sharedFields(values), variants })
  return { id: productId }
}

interface MedusaAddress {
  first_name?: string | null
  last_name?: string | null
  company?: string | null
  address_1?: string | null
  address_2?: string | null
  city?: string | null
  province?: string | null
  postal_code?: string | null
  country_code?: string | null
  phone?: string | null
}

interface MedusaOrder {
  id: string
  metadata?: Record<string, unknown> | null
  display_id: number
  status: string
  payment_status?: string | null
  fulfillment_status?: string | null
  email?: string | null
  currency_code: string
  total: number
  subtotal?: number | null
  item_subtotal?: number | null
  shipping_total?: number | null
  tax_total?: number | null
  discount_total?: number | null
  created_at: string
  items?:
    | {
        id: string
        title: string
        product_title?: string | null
        variant_title?: string | null
        quantity: number
        unit_price: number
        total?: number | null
        thumbnail?: string | null
        metadata?: Record<string, unknown> | null
        requires_shipping?: boolean | null
        detail?: { fulfilled_quantity?: number | null } | null
      }[]
    | null
  shipping_address?: MedusaAddress | null
  billing_address?: MedusaAddress | null
  shipping_methods?: { name: string }[] | null
  payment_collections?:
    | {
        payments?:
          | {
              id: string
              provider_id: string
              captured_at?: string | null
              canceled_at?: string | null
              captures?: { amount?: number | null }[] | null
              refunds?: { amount?: number | null }[] | null
            }[]
          | null
      }[]
    | null
  fulfillments?: MedusaFulfillment[] | null
}

interface MedusaFulfillment {
  id: string
  created_at: string
  shipped_at?: string | null
  delivered_at?: string | null
  canceled_at?: string | null
  requires_shipping?: boolean | null
  labels?: { tracking_number?: string | null; tracking_url?: string | null }[] | null
  items?: { line_item_id?: string | null; quantity: number }[] | null
  metadata?: Record<string, unknown> | null
}

const ORDER_LIST_FIELDS =
  'id,metadata,display_id,status,payment_status,fulfillment_status,email,currency_code,total,created_at,items.id,items.quantity,items.requires_shipping,fulfillments.shipped_at,fulfillments.delivered_at,fulfillments.canceled_at,fulfillments.items.line_item_id,fulfillments.items.quantity,shipping_address.first_name,shipping_address.last_name,shipping_address.company'
const ORDER_DETAIL_FIELDS =
  'id,metadata,display_id,status,payment_status,fulfillment_status,email,currency_code,total,subtotal,item_subtotal,shipping_total,tax_total,discount_total,created_at,*items,*shipping_address,*billing_address,*shipping_methods,*payment_collections,*payment_collections.payments,*payment_collections.payments.captures,*payment_collections.payments.refunds,items.detail.fulfilled_quantity,*fulfillments,*fulfillments.labels,*fulfillments.items'

function personOf(address: MedusaAddress | null | undefined) {
  return [address?.first_name, address?.last_name].filter(Boolean).join(' ').trim()
}

function addressOf(address: MedusaAddress | null | undefined): OrderAddress | null {
  if (!address) return null
  const cityLine = [address.city, address.province, address.postal_code].filter(Boolean).join(', ')
  const lines = [
    address.address_1,
    address.address_2,
    cityLine,
    address.country_code?.toUpperCase(),
  ].filter((line): line is string => Boolean(line))
  const name = personOf(address)
  if (!name && lines.length === 0) return null
  return { name, company: address.company || null, lines, phone: address.phone || null }
}

// Medusa counts the design fee, which ships nothing and is closed out at shipping, as a line to fulfil.
function fulfillmentStageOf(order: MedusaOrder): string {
  const medusa = order.fulfillment_status ?? 'not_fulfilled'
  if (order.status === 'canceled') return 'canceled'
  const parcels = (order.items ?? []).filter(ships)
  const wanted = parcels.reduce((sum, item) => sum + item.quantity, 0)
  if (!wanted) return medusa
  const ids = new Set(parcels.map((item) => item.id))
  const counted = (done: (f: MedusaFulfillment) => boolean) =>
    (order.fulfillments ?? [])
      .filter((f) => !f.canceled_at && done(f))
      .flatMap((f) => f.items ?? [])
      .reduce((sum, item) => sum + (ids.has(item.line_item_id ?? '') ? item.quantity : 0), 0)
  for (const [done, full, part] of [
    [(f: MedusaFulfillment) => !!f.delivered_at, 'delivered', 'partially_delivered'],
    [(f: MedusaFulfillment) => !!f.shipped_at, 'shipped', 'partially_shipped'],
    [() => true, 'fulfilled', 'partially_fulfilled'],
  ] as const) {
    const count = counted(done)
    if (count >= wanted) return full
    if (count > 0) return part
  }
  // Before anything is packed the proof says where the job stands.
  const proof = orderProofSchema.safeParse(order.metadata?.proof).data
  if (!proof) return 'needs_proof'
  if (proof.printing_at) return 'printing'
  const supplier = orderSupplierSchema.safeParse(order.metadata?.supplier).data
  if (proof.status === 'approved' && supplier) {
    return supplier.sent_at ? 'sent_to_supplier' : 'processing'
  }
  return { sent: 'proof_sent', changes: 'proof_changes', approved: 'not_fulfilled' }[proof.status]
}

function orderRowOf(order: MedusaOrder): OrderRow {
  return {
    id: order.id,
    displayId: order.display_id,
    status: order.status,
    paymentStatus: order.payment_status ?? 'not_paid',
    fulfillmentStatus: fulfillmentStageOf(order),
    customer:
      personOf(order.shipping_address) || order.shipping_address?.company || order.email || 'Guest',
    email: order.email ?? null,
    total: order.total,
    currency: order.currency_code,
    itemCount: (order.items ?? []).reduce((sum, item) => sum + item.quantity, 0),
    placedAt: order.created_at,
  }
}

export async function listOrders(query: OrderQuery): Promise<OrderPage> {
  // An admin pasting "#1042" means order 1042, which Medusa's search matches by its number.
  const search = query.search.replace(/^#/, '').trim()
  const { orders, count } = (await shop.admin.order.list({
    limit: ORDER_PAGE_SIZE,
    offset: (query.page - 1) * ORDER_PAGE_SIZE,
    order: '-created_at',
    fields: ORDER_LIST_FIELDS,
    ...(search ? { q: search } : {}),
    ...(query.status === 'all' ? {} : { status: query.status }),
  })) as { orders: MedusaOrder[]; count: number }
  return {
    rows: orders.map(orderRowOf),
    total: count,
    pageCount: Math.max(1, Math.ceil(count / ORDER_PAGE_SIZE)),
  }
}

export async function loadOrder(orderId: string): Promise<OrderDetail | undefined> {
  let order: MedusaOrder
  try {
    ;({ order } = (await shop.admin.order.retrieve(orderId, {
      fields: ORDER_DETAIL_FIELDS,
    })) as { order: MedusaOrder })
  } catch (error) {
    if ((error as { status?: number }).status === 404) return undefined
    throw error
  }

  return {
    ...orderRowOf(order),
    items: (order.items ?? []).map((item) => ({
      id: item.id,
      title: item.product_title || item.title,
      // The portal's products without options get one "Default" variant, which says nothing.
      choices:
        item.variant_title && item.variant_title !== DEFAULT_OPTION.name
          ? item.variant_title
          : null,
      design: orderDesignSchema.safeParse(item.metadata?.design).data ?? null,
      quantity: item.quantity,
      unitPrice: item.unit_price,
      total: item.total ?? item.unit_price * item.quantity,
      thumbnail: item.thumbnail ?? null,
    })),
    // Medusa's subtotal already includes shipping, which the table lists on its own line.
    subtotal: order.item_subtotal ?? order.subtotal ?? order.total,
    shippingTotal: order.shipping_total ?? 0,
    taxTotal: order.tax_total ?? 0,
    discountTotal: order.discount_total ?? 0,
    shippingMethod: order.shipping_methods?.[0]?.name ?? null,
    shippingAddress: addressOf(order.shipping_address),
    billingAddress: addressOf(order.billing_address),
    paymentProvider: order.payment_collections?.[0]?.payments?.[0]?.provider_id ?? null,
    fulfillments: liveShipments(order).map((fulfillment) => ({
      id: fulfillment.id,
      createdAt: fulfillment.created_at,
      shippedAt: fulfillment.shipped_at ?? null,
      deliveredAt: fulfillment.delivered_at ?? null,
      tracking: (fulfillment.labels ?? []).flatMap((label) =>
        label.tracking_number
          ? [{ number: label.tracking_number, url: label.tracking_url || null }]
          : [],
      ),
      carrierStatus:
        carrierStatusSchema.safeParse(fulfillment.metadata?.carrier_status).data ?? null,
    })),
    capturablePaymentId: capturablePaymentOf(order),
    refunds: refundsOf(order),
    proof: orderProofSchema.safeParse(order.metadata?.proof).data ?? null,
    supplier: orderSupplierSchema.safeParse(order.metadata?.supplier).data ?? null,
    unfulfilledCount:
      order.status === 'canceled'
        ? 0
        : unfulfilledOf(order).reduce((sum, line) => sum + line.quantity, 0),
  }
}

const cents = (amount: number) => Math.round(amount * 100) / 100
const total = (rows?: { amount?: number | null }[] | null) =>
  cents((rows ?? []).reduce((sum, row) => sum + Number(row.amount ?? 0), 0))

function refundsOf(order: MedusaOrder): OrderRefunds | null {
  const payments = (order.payment_collections ?? [])
    .flatMap((collection) => collection.payments ?? [])
    .filter((payment) => !payment.canceled_at)
  const captured = cents(payments.reduce((sum, p) => sum + total(p.captures), 0))
  if (!captured) return null
  const refunded = cents(payments.reduce((sum, p) => sum + total(p.refunds), 0))
  return {
    captured,
    refunded,
    refundable: cents(captured - refunded),
    byInvoice: payments.every((p) => p.provider_id === 'pp_system_default'),
  }
}

/** Refunds part or all of what was paid; the shop checks the amount and emails the customer. */
export async function refundOrder(orderId: string, values: RefundFormValues, attemptKey: string) {
  await shop.client.fetch(`/admin/orders/${encodeURIComponent(orderId)}/refund`, {
    method: 'POST',
    body: { amount: values.amount, note: values.note, idempotency_key: attemptKey },
  })
}

function capturablePaymentOf(order: MedusaOrder) {
  if (order.status === 'canceled' || order.payment_status !== 'authorized') return null
  const payments = order.payment_collections?.flatMap((collection) => collection.payments ?? [])
  return payments?.find((payment) => !payment.captured_at && !payment.canceled_at)?.id ?? null
}

// The design-service fee ships nothing, and Medusa refuses a fulfillment mixing it with parcels.
const ships = (entry: { requires_shipping?: boolean | null }) => entry.requires_shipping !== false

function liveShipments(order: MedusaOrder) {
  return (order.fulfillments ?? []).filter((f) => !f.canceled_at && ships(f))
}

function unfulfilledOf(order: MedusaOrder, shipped = true) {
  return (order.items ?? []).flatMap((item) => {
    if (ships(item) !== shipped) return []
    const quantity = item.quantity - (item.detail?.fulfilled_quantity ?? 0)
    return quantity > 0 ? [{ id: item.id, quantity }] : []
  })
}

export class OrderStateError extends Error {}

async function retrieveOrder(orderId: string) {
  const { order } = (await shop.admin.order.retrieve(orderId, {
    fields: ORDER_DETAIL_FIELDS,
  })) as { order: MedusaOrder }
  return order
}

export async function capturePayment(orderId: string) {
  const paymentId = capturablePaymentOf(await retrieveOrder(orderId))
  if (!paymentId) throw new OrderStateError('This order has no payment waiting to be captured.')
  await shop.admin.payment.capture(paymentId, {})
}

/**
 * Ships everything not yet shipped: reuses a packed-but-unshipped fulfillment (a retry after a
 * failed shipment) or packs the remaining units first.
 */
/** Closes out lines that ship nothing (the design fee) so the order can complete once parcels land. */
async function fulfillServices(orderId: string, order: MedusaOrder) {
  const services = unfulfilledOf(order, false)
  if (services.length) await shop.admin.order.createFulfillment(orderId, { items: services })
  const after = services.length ? await retrieveOrder(orderId) : order
  for (const f of after.fulfillments ?? []) {
    if (!f.canceled_at && !ships(f) && !f.delivered_at) {
      await shop.admin.order.markAsDelivered(orderId, f.id)
    }
  }
}

export async function shipOrder(orderId: string, tracking: ShipOrderValues) {
  const order = await retrieveOrder(orderId)
  if (order.status === 'canceled') throw new OrderStateError('This order was canceled.')
  // Printing waits on the customer's sign-off, so nothing ships against an unapproved proof.
  if (orderProofSchema.safeParse(order.metadata?.proof).data?.status !== 'approved') {
    throw new OrderStateError(
      'The customer has not approved the proof yet. Ship once they approve it.',
    )
  }
  await fulfillServices(orderId, order)
  const live = liveShipments(order)
  let pending = live.find((f) => !f.shipped_at)
  if (!pending) {
    const items = unfulfilledOf(order)
    if (!items.length) throw new OrderStateError('Everything on this order has already shipped.')
    await shop.admin.order.createFulfillment(orderId, { items })
    const after = await retrieveOrder(orderId)
    const known = new Set(live.map((f) => f.id))
    pending = liveShipments(after).find((f) => !known.has(f.id))
    if (!pending) throw new Error('Medusa created no fulfillment')
  }
  await shop.admin.order.createShipment(orderId, pending.id, {
    items: (pending.items ?? []).flatMap((item) =>
      item.line_item_id ? [{ id: item.line_item_id, quantity: item.quantity }] : [],
    ),
    labels: tracking.trackingNumber
      ? [
          {
            tracking_number: tracking.trackingNumber,
            // The shop's tracking job recognises the carrier by this link, so a tracked parcel always gets one.
            tracking_url:
              tracking.trackingUrl ||
              (tracking.carrier
                ? carrierTrackingUrl[tracking.carrier](tracking.trackingNumber)
                : ''),
            label_url: '',
          },
        ]
      : [],
  })
}

const carrierTrackingUrl = {
  dhl: (n: string) =>
    `https://www.dhl.com/global-en/home/tracking.html?tracking-id=${encodeURIComponent(n)}`,
  fedex: (n: string) => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}`,
}

export async function markDelivered(orderId: string, fulfillmentId: string) {
  const order = await retrieveOrder(orderId)
  const fulfillment = order.fulfillments?.find((f) => f.id === fulfillmentId && !f.canceled_at)
  if (!fulfillment?.shipped_at)
    throw new OrderStateError('Ship this order before marking it delivered.')
  if (!fulfillment.delivered_at) await shop.admin.order.markAsDelivered(orderId, fulfillmentId)
  // Medusa leaves a delivered order pending, so the last delivery closes it out as completed.
  const others = liveShipments(order).filter((f) => f.id !== fulfillmentId)
  if (unfulfilledOf(order).length === 0 && others.every((f) => f.delivered_at)) {
    await shop.admin.order.complete(orderId, {})
  }
}

export async function cancelOrder(orderId: string) {
  const order = await retrieveOrder(orderId)
  if (order.status === 'canceled') return
  const live = (order.fulfillments ?? []).filter((f) => !f.canceled_at)
  if (live.some((f) => f.shipped_at)) {
    throw new OrderStateError('A shipped order cannot be canceled.')
  }
  // Medusa refuses to cancel an order that still has packed fulfillments.
  for (const fulfillment of live) {
    await shop.admin.order.cancelFulfillment(orderId, fulfillment.id, {})
  }
  await shop.admin.order.cancel(orderId)
}

export async function uploadImages(files: File[]) {
  const { files: uploaded } = (await shop.admin.upload.create({ files })) as {
    files: { url: string }[]
  }
  return uploaded.map(({ url }) => ({ url }))
}

/** Uploads the proof files to the shop, then has the shop store them and email the customer. */
export async function sendProof(orderId: string, files: File[], note: string) {
  const { files: uploaded } = (await shop.admin.upload.create({ files })) as {
    files: { url: string }[]
  }
  await shop.client.fetch(`/admin/orders/${encodeURIComponent(orderId)}/proof`, {
    method: 'POST',
    body: {
      files: uploaded.map(({ url }, index) => ({ url, name: files[index]?.name ?? 'Proof' })),
      note,
    },
  })
}

/** Has the shop record the supplier picked for an order, or clear the pick with null. */
export async function assignSupplier(orderId: string, supplierId: string | null, actor: string) {
  await shop.client.fetch(`/admin/orders/${encodeURIComponent(orderId)}/supplier`, {
    method: 'POST',
    body: { supplier_id: supplierId, actor },
  })
}

/** The order PDF the supplier would get, so staff can check it before it goes out. */
/** Where the shop keeps a stored file right now; the shop answers with a redirect to it. */
export async function shopFileLocation(key: string) {
  const base = process.env.SHOP_URL || 'http://localhost:9100'
  const response = await fetch(`${base}/files/${encodeURIComponent(key)}`, {
    redirect: 'manual',
    cache: 'no-store',
  })
  const location = response.headers.get('location')
  return response.status >= 300 && response.status < 400 && location ? location : null
}

export async function readSupplierPdf(orderId: string) {
  const { name, data } = await shop.client.fetch<{ name: string; data: string }>(
    `/admin/orders/${encodeURIComponent(orderId)}/supplier/pdf`,
    { cache: 'no-store' },
  )
  return { name, content: Buffer.from(data, 'base64') }
}

export async function previewSupplierEmail(orderId: string, note: string) {
  return shop.client.fetch<SupplierEmailPreview>(
    `/admin/orders/${encodeURIComponent(orderId)}/supplier/send`,
    { method: 'POST', body: { preview: true, note } },
  )
}

/** Emails the order summary to the picked supplier; the shop records the send on the order. */
export async function sendSupplierEmail(orderId: string, note: string, actor: string) {
  await shop.client.fetch(`/admin/orders/${encodeURIComponent(orderId)}/supplier/send`, {
    method: 'POST',
    body: { note, actor },
  })
}

export async function startPrinting(orderId: string) {
  await shop.client.fetch(`/admin/orders/${encodeURIComponent(orderId)}/printing`, {
    method: 'POST',
  })
}

const IHP_SHIPPING_PROVIDER = 'ihp-shipping_ihp'

type ShippingOptionRow = {
  id: string
  provider_id: string
  data?: {
    amount?: number
    free_over?: number | null
    days_min?: number
    days_max?: number
  } | null
  type?: { code?: string } | null
}

async function settingsSources() {
  const [{ stores }, { shipping_options }] = (await Promise.all([
    shop.admin.store.list({ fields: 'id,metadata' }),
    shop.admin.shippingOption.list({ fields: 'id,provider_id,data,type.code', limit: 100 }),
  ])) as [
    { stores: { id: string; metadata?: Record<string, unknown> | null }[] },
    { shipping_options: ShippingOptionRow[] },
  ]
  const store = stores[0]
  if (!store) throw new Error('The shop has no store record')
  const option = (code: string) =>
    shipping_options.find((o) => o.provider_id === IHP_SHIPPING_PROVIDER && o.type?.code === code)
  return { store, standard: option('standard'), rush: option('rush') }
}

/** The design fee lives on the store's metadata; the US rates on their shipping options' data. */
export async function loadShopSettings(): Promise<ShopSettingsValues | null> {
  const { store, standard, rush } = await settingsSources()
  if (!standard || !rush) return null
  const fees = (store.metadata?.ihp_design_fees ?? {}) as Record<string, number>
  return {
    designFee: fees.usd ?? 50,
    standardRate: standard.data?.amount ?? 0,
    standardDaysMin: standard.data?.days_min ?? DEFAULT_DELIVERY_DAYS.standard.min,
    standardDaysMax: standard.data?.days_max ?? DEFAULT_DELIVERY_DAYS.standard.max,
    freeOver: standard.data?.free_over ?? null,
    rushRate: rush.data?.amount ?? 0,
    rushDaysMin: rush.data?.days_min ?? DEFAULT_DELIVERY_DAYS.rush.min,
    rushDaysMax: rush.data?.days_max ?? DEFAULT_DELIVERY_DAYS.rush.max,
  }
}

export async function saveShopSettings(values: ShopSettingsValues) {
  const { store, standard, rush } = await settingsSources()
  if (!standard || !rush) {
    throw new OrderStateError('US shipping is not set up yet. Run the us-shipping script first.')
  }
  const fees = (store.metadata?.ihp_design_fees ?? {}) as Record<string, number>
  await Promise.all([
    shop.admin.store.update(store.id, {
      metadata: { ...store.metadata, ihp_design_fees: { ...fees, usd: values.designFee } },
    }),
    // Spread first so a rate's other settings, like the per-kg charge, survive a save.
    shop.admin.shippingOption.update(standard.id, {
      data: {
        ...standard.data,
        amount: values.standardRate,
        free_over: values.freeOver,
        days_min: values.standardDaysMin,
        days_max: values.standardDaysMax,
      },
    }),
    shop.admin.shippingOption.update(rush.id, {
      data: {
        ...rush.data,
        amount: values.rushRate,
        free_over: null,
        days_min: values.rushDaysMin,
        days_max: values.rushDaysMax,
      },
    }),
  ])
}

type MedusaPromotion = {
  id: string
  code?: string | null
  status?: string | null
  application_method?: { type?: string | null; value?: number | null } | null
}

function discountRowOf(p: MedusaPromotion): DiscountRow {
  return {
    id: p.id,
    code: p.code ?? '',
    kind: p.application_method?.type === 'fixed' ? 'fixed' : 'percentage',
    value: Number(p.application_method?.value ?? 0),
    active: p.status === 'active',
  }
}

export async function listDiscounts(): Promise<DiscountRow[]> {
  const { promotions } = (await shop.admin.promotion.list({
    fields: 'id,code,status,application_method.type,application_method.value',
    limit: 200,
  })) as { promotions: MedusaPromotion[] }
  return promotions.map(discountRowOf).sort((a, b) => a.code.localeCompare(b.code))
}

/** A whole-order discount in the US store; a fixed amount is in dollars. */
export async function createDiscount(values: DiscountFormValues): Promise<DiscountRow> {
  const { promotion } = (await shop.admin.promotion.create({
    code: values.code,
    type: 'standard',
    status: 'active',
    is_automatic: false,
    application_method: {
      type: values.kind,
      target_type: 'order',
      allocation: 'across',
      value: values.value,
      ...(values.kind === 'fixed' ? { currency_code: 'usd' } : {}),
    },
  })) as { promotion: MedusaPromotion }
  return discountRowOf(promotion)
}

export async function setDiscountActive(id: string, active: boolean) {
  await shop.admin.promotion.update(id, { status: active ? 'active' : 'inactive' })
}

type SalesOrder = {
  id: string
  status: string
  currency_code: string
  total: number
  items?:
    | {
        product_title?: string | null
        title: string
        quantity: number
        total?: number | null
        requires_shipping?: boolean | null
      }[]
    | null
}

const SALES_PAGE = 200
// shortcut: reads every order in the window on each load; move to a stored daily rollup past a few thousand orders a month.
const SALES_MAX_PAGES = 25

/** US-dollar sales over the last `days`, without canceled orders; the fee counts as revenue, not product. */
export async function salesOverview(days = 30): Promise<SalesOverview> {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
  const orders: SalesOrder[] = []
  for (let page = 0; page < SALES_MAX_PAGES; page++) {
    const { orders: batch } = (await shop.admin.order.list({
      limit: SALES_PAGE,
      offset: page * SALES_PAGE,
      created_at: { $gte: since },
      fields:
        'id,status,currency_code,total,items.product_title,items.title,items.quantity,items.total,items.requires_shipping',
    } as Record<string, unknown>)) as { orders: SalesOrder[] }
    orders.push(...batch)
    if (batch.length < SALES_PAGE) break
  }
  const counted = orders.filter((o) => o.status !== 'canceled' && o.currency_code === 'usd')
  const revenue = counted.reduce((sum, o) => sum + Number(o.total ?? 0), 0)
  const products = new Map<string, { title: string; units: number; revenue: number }>()
  for (const item of counted.flatMap((o) => o.items ?? [])) {
    if (item.requires_shipping === false) continue
    const title = item.product_title || item.title
    const row = products.get(title) ?? { title, units: 0, revenue: 0 }
    row.units += Number(item.quantity)
    row.revenue += Number(item.total ?? 0)
    products.set(title, row)
  }
  return {
    days,
    orders: counted.length,
    revenue,
    averageOrder: counted.length ? revenue / counted.length : 0,
    topProducts: [...products.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
  }
}

type MedusaCustomer = {
  id: string
  email: string
  first_name?: string | null
  last_name?: string | null
  company_name?: string | null
  has_account?: boolean | null
  metadata?: Record<string, unknown> | null
}

const CUSTOMER_FIELDS = 'id,email,first_name,last_name,company_name,has_account,metadata'

function businessCustomerOf(c: MedusaCustomer): BusinessCustomer {
  const name = [c.first_name, c.last_name].filter(Boolean).join(' ').trim()
  return { id: c.id, email: c.email, name: name || null, company: c.company_name ?? null }
}

// shortcut: scans up to 1,000 customers for the flag; filter server-side once the shop has more.
export async function listBusinessCustomers(): Promise<BusinessCustomer[]> {
  const { customers } = (await shop.admin.customer.list({
    fields: CUSTOMER_FIELDS,
    limit: 1000,
  })) as { customers: MedusaCustomer[] }
  return customers
    .filter((c) => c.metadata?.ihp_business === true)
    .map(businessCustomerOf)
    .sort((a, b) => a.email.localeCompare(b.email))
}

/** Lets a signed-up customer pay by invoice; checkout reads this flag from their metadata. */
export async function addBusinessCustomer(email: string): Promise<BusinessCustomer> {
  const { customers } = (await shop.admin.customer.list({
    email,
    fields: CUSTOMER_FIELDS,
  } as Record<string, unknown>)) as { customers: MedusaCustomer[] }
  const customer = customers.find((c) => c.has_account) ?? customers[0]
  if (!customer?.has_account) {
    throw new OrderStateError(
      'No shop account uses that email. Ask the customer to create an account first, then add them.',
    )
  }
  await shop.admin.customer.update(customer.id, {
    metadata: { ...customer.metadata, ihp_business: true },
  })
  return businessCustomerOf(customer)
}

export async function removeBusinessCustomer(id: string) {
  const { customer } = (await shop.admin.customer.retrieve(id, { fields: 'id,metadata' })) as {
    customer: MedusaCustomer
  }
  await shop.admin.customer.update(id, {
    metadata: { ...customer.metadata, ihp_business: false },
  })
}
