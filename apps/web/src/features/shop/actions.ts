'use server'

import { canManageOrganization, membershipOf, requireOnboarded } from '@/lib/auth-guard'
import { isShopConfigured } from '@/lib/shop'
import {
  IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_IMAGES,
  orderQuerySchema,
  productFormSchema,
  proofFormSchema,
  refundFormSchema,
  shipOrderSchema,
  sendSupplierSchema,
  type SupplierEmailPreview,
  shopSettingsSchema,
  discountFormSchema,
  type DiscountFormValues,
  type DiscountRow,
  type SalesOverview,
  businessCustomerSchema,
  type BusinessCustomer,
  type ShopSettingsValues,
  type CategoryOption,
  type OrderPage,
  type ProductFormInput,
  type ProductRow,
  type RefundFormValues,
  type ShipOrderValues,
} from './schema'
import {
  cancelOrder,
  capturePayment,
  ChoicesChangedError,
  createProduct,
  deleteProduct,
  listCategories,
  listOrders,
  listProducts,
  markDelivered,
  OrderStateError,
  sendProof,
  loadShopSettings,
  listDiscounts,
  salesOverview,
  listBusinessCustomers,
  addBusinessCustomer,
  removeBusinessCustomer,
  createDiscount,
  setDiscountActive,
  saveShopSettings,
  refundOrder,
  shipOrder,
  startPrinting,
  assignSupplier,
  previewSupplierEmail,
  sendSupplierEmail,
  updateProduct,
  uploadImages,
} from './service'

export type Result<T> = { ok: true; data: T } | { ok: false; message: string }

const NOT_ADMIN = 'Only admins can manage the shop.'
const NOT_CONNECTED =
  'The shop is not connected — set SHOP_URL and SHOP_SECRET_KEY on the portal, then try again.'
const UNREACHABLE = 'Could not reach the shop. Check that it is running, then try again.'
const REJECTED_KEY =
  'The shop rejected the portal’s key. Set SHOP_SECRET_KEY to the sk_… key from pnpm shop:portal-key (not the pk_… storefront key), then restart the portal.'
const INVALID = 'Check the highlighted fields and try again.'
const GONE = 'That product no longer exists in the shop.'

// Medusa's answer is only ever logged; the admin sees a plain sentence.
async function guarded<T>(work: () => Promise<T>, failure = UNREACHABLE): Promise<Result<T>> {
  const { profile } = await requireOnboarded()
  if (!canManageOrganization(membershipOf(profile))) return { ok: false, message: NOT_ADMIN }
  if (!isShopConfigured()) return { ok: false, message: NOT_CONNECTED }
  try {
    return { ok: true, data: await work() }
  } catch (error) {
    if (error instanceof ChoicesChangedError || error instanceof OrderStateError) {
      return { ok: false, message: error.message }
    }
    const { status, message } = error as { status?: number; message?: string }
    if (status === 401) return { ok: false, message: REJECTED_KEY }
    console.error('[shop]', error)
    // A 400 means Medusa read the request and refused it, and its reason is the admin's next step.
    if (status === 400 && message)
      return { ok: false, message: `${failure} The shop said: ${message}` }
    return { ok: false, message: failure }
  }
}

export async function listShopProducts(): Promise<Result<ProductRow[]>> {
  return guarded(listProducts)
}

export async function listShopOrders(input: unknown): Promise<Result<OrderPage>> {
  const query = orderQuerySchema.parse(input ?? {})
  return guarded(() => listOrders(query), 'Could not load orders from the shop.')
}

export async function listShopCategories(): Promise<Result<CategoryOption[]>> {
  return guarded(listCategories)
}

export async function createShopProduct(input: ProductFormInput): Promise<Result<{ id: string }>> {
  const parsed = productFormSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: INVALID }
  return guarded(() => createProduct(parsed.data), 'Could not create the product in the shop.')
}

export async function deleteShopProduct(productId: string): Promise<Result<{ id: string }>> {
  if (typeof productId !== 'string' || !/^prod_[a-zA-Z0-9_-]+$/.test(productId)) {
    return { ok: false, message: INVALID }
  }
  return guarded(
    () => deleteProduct(productId),
    'Could not delete the product. Refresh and try again.',
  )
}

export async function updateShopProduct(
  productId: string,
  input: ProductFormInput,
): Promise<Result<{ id: string }>> {
  const parsed = productFormSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: INVALID }
  const result = await guarded(
    () => updateProduct(productId, parsed.data),
    'Could not save the product in the shop.',
  )
  if (result.ok && !result.data) return { ok: false, message: GONE }
  return result as Result<{ id: string }>
}

export async function uploadShopImages(formData: FormData): Promise<Result<{ url: string }[]>> {
  const files = formData.getAll('images').filter((value): value is File => value instanceof File)
  if (files.length === 0) return { ok: true, data: [] }
  if (files.length > MAX_IMAGES) return { ok: false, message: `Add at most ${MAX_IMAGES} images.` }
  const wrong = files.find(
    (file) =>
      !(IMAGE_TYPES as readonly string[]).includes(file.type) || file.size > MAX_IMAGE_BYTES,
  )
  if (wrong) {
    return { ok: false, message: `“${wrong.name}” must be a PNG, JPEG or WebP under 8 MB.` }
  }
  return guarded(() => uploadImages(files), 'Could not upload the images to the shop.')
}

const ORDER_ID = /^order_[A-Za-z0-9]+$/
const FULFILLMENT_ID = /^ful_[A-Za-z0-9]+$/
const BAD_ORDER = 'That order could not be found.'

export async function captureShopPayment(orderId: string): Promise<Result<void>> {
  if (!ORDER_ID.test(orderId)) return { ok: false, message: BAD_ORDER }
  return guarded(() => capturePayment(orderId), 'Could not capture the payment.')
}

export async function shipShopOrder(
  orderId: string,
  input: ShipOrderValues,
): Promise<Result<void>> {
  if (!ORDER_ID.test(orderId)) return { ok: false, message: BAD_ORDER }
  const parsed = shipOrderSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: INVALID }
  return guarded(() => shipOrder(orderId, parsed.data), 'Could not mark the order shipped.')
}

export async function markShopOrderDelivered(
  orderId: string,
  fulfillmentId: string,
): Promise<Result<void>> {
  if (!ORDER_ID.test(orderId) || !FULFILLMENT_ID.test(fulfillmentId)) {
    return { ok: false, message: BAD_ORDER }
  }
  return guarded(() => markDelivered(orderId, fulfillmentId), 'Could not mark the order delivered.')
}

export async function cancelShopOrder(orderId: string): Promise<Result<void>> {
  if (!ORDER_ID.test(orderId)) return { ok: false, message: BAD_ORDER }
  return guarded(() => cancelOrder(orderId), 'Could not cancel the order.')
}

// One key per refund attempt, so a retried request after a lost answer never refunds twice.
const ATTEMPT_KEY = /^[\w-]{8,100}$/

export async function refundShopOrder(
  orderId: string,
  input: RefundFormValues,
  attemptKey: string,
): Promise<Result<void>> {
  if (!ORDER_ID.test(orderId)) return { ok: false, message: BAD_ORDER }
  if (!ATTEMPT_KEY.test(attemptKey)) return { ok: false, message: INVALID }
  const parsed = refundFormSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? INVALID }
  return guarded(() => refundOrder(orderId, parsed.data, attemptKey), 'Could not refund.')
}

export async function sendShopProof(orderId: string, formData: FormData): Promise<Result<void>> {
  if (!ORDER_ID.test(orderId)) return { ok: false, message: BAD_ORDER }
  const parsed = proofFormSchema.safeParse({
    files: formData.getAll('files').filter((value) => value instanceof File),
    note: formData.get('note') ?? '',
  })
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? INVALID }
  }
  return guarded(
    () => sendProof(orderId, parsed.data.files, parsed.data.note),
    'Could not send the proof.',
  )
}

export async function startShopPrinting(orderId: string): Promise<Result<void>> {
  if (!ORDER_ID.test(orderId)) return { ok: false, message: BAD_ORDER }
  return guarded(() => startPrinting(orderId), 'Could not mark the order as printing.')
}

const SUPPLIER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function assignShopSupplier(
  orderId: string,
  supplierId: string | null,
): Promise<Result<void>> {
  if (!ORDER_ID.test(orderId)) return { ok: false, message: BAD_ORDER }
  if (supplierId !== null && !SUPPLIER_ID.test(supplierId)) {
    return { ok: false, message: 'Choose a supplier from the list.' }
  }
  const { user } = await requireOnboarded()
  return guarded(
    () => assignSupplier(orderId, supplierId, user.name || user.email),
    'Could not save the supplier on this order.',
  )
}

export async function previewShopSupplierEmail(
  orderId: string,
): Promise<Result<SupplierEmailPreview>> {
  if (!ORDER_ID.test(orderId)) return { ok: false, message: BAD_ORDER }
  return guarded(() => previewSupplierEmail(orderId, ''), 'Could not build the supplier email.')
}

export async function sendShopSupplierEmail(
  orderId: string,
  input: unknown,
): Promise<Result<void>> {
  if (!ORDER_ID.test(orderId)) return { ok: false, message: BAD_ORDER }
  const parsed = sendSupplierSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: INVALID }
  const { user } = await requireOnboarded()
  return guarded(
    () => sendSupplierEmail(orderId, parsed.data.note, user.name || user.email),
    'Could not send the order to the supplier.',
  )
}

export async function getShopSettings(): Promise<Result<ShopSettingsValues | null>> {
  return guarded(() => loadShopSettings())
}

export async function updateShopSettings(input: ShopSettingsValues): Promise<Result<void>> {
  const parsed = shopSettingsSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: INVALID }
  return guarded(() => saveShopSettings(parsed.data), 'Could not save the shop settings.')
}

export async function listShopDiscounts(): Promise<Result<DiscountRow[]>> {
  return guarded(() => listDiscounts())
}

export async function createShopDiscount(input: DiscountFormValues): Promise<Result<DiscountRow>> {
  const parsed = discountFormSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: INVALID }
  return guarded(
    () => createDiscount(parsed.data),
    'Could not create the discount. The code may already exist.',
  )
}

const PROMOTION_ID = /^promo_[A-Za-z0-9]+$/

export async function setShopDiscountActive(id: string, active: boolean): Promise<Result<void>> {
  if (!PROMOTION_ID.test(id)) return { ok: false, message: 'That discount could not be found.' }
  return guarded(() => setDiscountActive(id, active), 'Could not change the discount.')
}

export async function getShopSalesOverview(): Promise<Result<SalesOverview>> {
  return guarded(() => salesOverview(30))
}

export async function listShopBusinessCustomers(): Promise<Result<BusinessCustomer[]>> {
  return guarded(() => listBusinessCustomers())
}

export async function addShopBusinessCustomer(email: string): Promise<Result<BusinessCustomer>> {
  const parsed = businessCustomerSchema.safeParse({ email })
  if (!parsed.success) return { ok: false, message: 'Enter a valid email.' }
  return guarded(
    () => addBusinessCustomer(parsed.data.email),
    'Could not add the business customer.',
  )
}

const CUSTOMER_ID = /^cus_[A-Za-z0-9]+$/

export async function removeShopBusinessCustomer(id: string): Promise<Result<void>> {
  if (!CUSTOMER_ID.test(id)) return { ok: false, message: 'That customer could not be found.' }
  return guarded(() => removeBusinessCustomer(id), 'Could not remove the business customer.')
}
