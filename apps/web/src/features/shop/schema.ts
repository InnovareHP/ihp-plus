import { z } from 'zod'
import { shopFileUrl } from '@/lib/routes'

export const PRODUCT_STATUSES = ['draft', 'published'] as const
export type ProductStatus = (typeof PRODUCT_STATUSES)[number]

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  draft: 'Draft — hidden from the shop',
  published: 'Published — on sale',
}

export const MAX_OPTIONS = 3
// Medusa makes one variant per combination of choices, so the product of choice counts is capped.
export const MAX_VARIANTS = 100
export const MAX_IMAGES = 6
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const

const money = z
  .number({ error: 'Enter an amount' })
  .min(0, 'An amount cannot be negative')
  .max(100_000, 'That is more than any product here costs')

export const optionValueSchema = z.object({
  label: z.string().trim().min(1, 'Name this choice').max(60, 'Keep it under 60 characters'),
  extra: money,
  extraPhp: money,
})

export const productOptionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name the option, e.g. Paper')
    .max(40, 'Keep it under 40 characters'),
  values: z
    .array(optionValueSchema)
    .min(1, 'Add at least one choice')
    .max(20, 'At most 20 choices'),
})

export const priceTierSchema = z.object({
  min: z.number({ error: 'Enter a quantity' }).int('Whole units only').min(1, 'At least 1'),
  max: z.number({ error: 'Enter a quantity' }).int('Whole units only').min(1, 'At least 1'),
  unitPrice: money.refine((value) => value > 0, 'A band needs a price above zero'),
  unitPricePhp: money.refine((value) => value > 0, 'A band needs a price above zero'),
})

const productFields = z.object({
  title: z.string().trim().min(1, 'Name the product').max(120, 'Keep it under 120 characters'),
  description: z.string().trim().max(2000, 'Keep it under 2,000 characters'),
  status: z.enum(PRODUCT_STATUSES),
  // Empty means no category.
  categoryId: z.string(),
  options: z.array(productOptionSchema).max(MAX_OPTIONS, `At most ${MAX_OPTIONS} options`),
  tiers: z
    .array(priceTierSchema)
    .min(1, 'Add at least one quantity band')
    .max(10, 'At most 10 bands'),
  images: z
    .array(z.object({ url: z.url().or(z.string().regex(/^\/catalog\/[a-z-]+\.webp$/)) }))
    .max(MAX_IMAGES, `At most ${MAX_IMAGES} images`),
})

function checkProduct(product: z.output<typeof productFields>, ctx: z.RefinementCtx) {
  product.tiers.forEach((tier, index) => {
    if (tier.max < tier.min) {
      ctx.addIssue({
        code: 'custom',
        path: ['tiers', index, 'max'],
        message: 'Must be at least the band’s minimum',
      })
    }
    const previous = product.tiers[index - 1]
    if (previous && tier.min !== previous.max + 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['tiers', index, 'min'],
        message: `Must start at ${previous.max + 1}, right after the band above`,
      })
    }
  })

  const names = product.options.map((option) => option.name.toLowerCase())
  product.options.forEach((option, index) => {
    if (names.indexOf(option.name.toLowerCase()) !== index) {
      ctx.addIssue({ code: 'custom', path: ['options', index, 'name'], message: 'Already used' })
    }
    const labels = option.values.map((value) => value.label.toLowerCase())
    option.values.forEach((value, valueIndex) => {
      if (labels.indexOf(value.label.toLowerCase()) !== valueIndex) {
        ctx.addIssue({
          code: 'custom',
          path: ['options', index, 'values', valueIndex, 'label'],
          message: 'Already a choice',
        })
      }
    })
  })

  const variants = product.options.reduce((count, option) => count * option.values.length, 1)
  if (variants > MAX_VARIANTS) {
    ctx.addIssue({
      code: 'custom',
      path: ['options'],
      message: `These choices make ${variants} combinations; keep it to ${MAX_VARIANTS}.`,
    })
  }
}

export const productFormSchema = productFields.superRefine(checkProduct)

// The form also holds files picked but not yet uploaded; the server action only sees URLs.
export const productEditorSchema = productFields
  .extend({ newImages: z.array(z.instanceof(File)) })
  .superRefine((product, ctx) => {
    checkProduct(product, ctx)
    if (product.images.length + product.newImages.length > MAX_IMAGES) {
      ctx.addIssue({
        code: 'custom',
        path: ['newImages'],
        message: `A product can have at most ${MAX_IMAGES} images; remove some first.`,
      })
    }
    const wrong = product.newImages.find(
      (file) =>
        !(IMAGE_TYPES as readonly string[]).includes(file.type) || file.size > MAX_IMAGE_BYTES,
    )
    if (wrong) {
      ctx.addIssue({
        code: 'custom',
        path: ['newImages'],
        message: `“${wrong.name}” must be a PNG, JPEG or WebP under 8 MB.`,
      })
    }
  })

export type ProductEditorInput = z.input<typeof productEditorSchema>
export type ProductEditorValues = z.output<typeof productEditorSchema>

export type ProductFormInput = z.input<typeof productFormSchema>
export type ProductFormValues = z.output<typeof productFormSchema>
export type ProductOption = z.output<typeof productOptionSchema>
export type PriceTier = z.output<typeof priceTierSchema>

// What the form keeps on the Medusa product; products priced before pesos reopen at ₱0 to be filled.
export const pricingMetadataSchema = z.object({
  options: z.array(
    productOptionSchema.extend({
      values: z.array(optionValueSchema.extend({ extraPhp: z.number().default(0) })),
    }),
  ),
  tiers: z.array(priceTierSchema.extend({ unitPricePhp: z.number().default(0) })),
})
export type PricingMetadata = z.output<typeof pricingMetadataSchema>

export const EMPTY_PRODUCT: ProductFormInput = {
  title: '',
  description: '',
  status: 'draft',
  categoryId: '',
  options: [],
  // The print shop's own bands: under 100 cannot be ordered and over 1,000 is a quote.
  tiers: [
    { min: 100, max: 249, unitPrice: 0, unitPricePhp: 0 },
    { min: 250, max: 499, unitPrice: 0, unitPricePhp: 0 },
    { min: 500, max: 1000, unitPrice: 0, unitPricePhp: 0 },
  ],
  images: [],
}

export interface ProductRow {
  id: string
  title: string
  status: ProductStatus | 'proposed' | 'rejected'
  category: string | null
  variantCount: number
  /** The first band's unit price before any option's extra, when the portal priced it. */
  fromPrice: number | null
  thumbnail: string | null
  updatedAt: string
}

export interface ProductDetail {
  id: string
  values: ProductFormInput
  /** False for a product the portal did not price, whose bands were read off its first variant. */
  pricedInPortal: boolean
}

export interface CategoryOption {
  id: string
  name: string
}

export const ORDER_STATUSES = [
  'pending',
  'requires_action',
  'completed',
  'canceled',
  'archived',
  'draft',
] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

// The statuses a shop admin filters by; drafts never reach this list.
export const ORDER_FILTERS = ['all', 'pending', 'requires_action', 'completed', 'canceled'] as const

export const ORDER_PAGE_SIZE = 25

export const orderQuerySchema = z.object({
  search: z.string().trim().max(100).catch('').default(''),
  status: z.enum(ORDER_FILTERS).catch('all').default('all'),
  page: z.coerce.number().int().min(1).max(10_000).catch(1).default(1),
})
export type OrderQuery = z.infer<typeof orderQuerySchema>
export const DEFAULT_ORDER_QUERY: OrderQuery = orderQuerySchema.parse({})

export interface OrderRow {
  id: string
  displayId: number
  status: string
  paymentStatus: string
  fulfillmentStatus: string
  customer: string
  email: string | null
  total: number
  currency: string
  itemCount: number
  placedAt: string
}

export interface OrderPage {
  rows: OrderRow[]
  total: number
  pageCount: number
}

export interface OrderAddress {
  name: string
  company: string | null
  lines: string[]
  phone: string | null
}

// Mirrors the shop's lib/files.ts: one path segment from its own uploads, never a path or a link.
export const SHOP_FILE_KEY = /^[\w.-][\w .()+-]{0,299}$/

// New orders keep only the stored file name, so the link is built here; older ones carry a full link.
const storedFileSchema = z
  .object({
    name: z.string(),
    key: z
      .string()
      .regex(SHOP_FILE_KEY)
      .refine((key) => !key.includes('..'))
      .optional(),
    url: z.url({ protocol: /^https?$/ }).optional(),
  })
  .refine((file) => file.key || file.url)
  .transform(({ name, key, url }) => ({ name, url: key ? shopFileUrl(key) : (url ?? '') }))

// Written by shoppers through the storefront, so it is parsed rather than trusted.
export const orderDesignSchema = z.object({
  kind: z.enum(['upload', 'request']),
  files: z.array(storedFileSchema).default([]),
  brief: z.string().nullish(),
  link: z.url({ protocol: /^https$/ }).nullish(),
})
export type OrderDesign = z.infer<typeof orderDesignSchema>

export interface OrderLine {
  id: string
  title: string
  choices: string | null
  design: OrderDesign | null
  quantity: number
  unitPrice: number
  total: number
  thumbnail: string | null
}

// Written by the shop's proof routes; the customer's feedback is free text.
export const orderProofSchema = z.object({
  status: z.enum(['sent', 'approved', 'changes']),
  round: z.number(),
  files: z.array(storedFileSchema),
  note: z.string().nullish(),
  feedback: z.string().nullish(),
  sent_at: z.string(),
  approved_at: z.string().nullish(),
  printing_at: z.string().nullish(),
})
export type OrderProof = z.infer<typeof orderProofSchema>

// Written by the shop's supplier route; a snapshot of the supplier as it was when picked.
export const orderSupplierSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  picked_at: z.string(),
  picked_by: z.string(),
  sent_at: z.string().nullish(),
  sends: z.array(z.object({ at: z.string(), by: z.string() })).nullish(),
})
export type OrderSupplier = z.infer<typeof orderSupplierSchema>

export const pickSupplierSchema = z.object({
  supplierId: z.string().min(1, 'Choose a supplier.'),
})
export type PickSupplierValues = z.infer<typeof pickSupplierSchema>

export const sendSupplierSchema = z.object({
  note: z.string().trim().max(2000, 'Keep the note under 2,000 characters.'),
})
export type SendSupplierValues = z.infer<typeof sendSupplierSchema>

/** The email a supplier would get, as the shop built it. */
export interface SupplierEmailPreview {
  subject: string
  to: string
  cc: string[]
  html: string
  text: string
  /** The PDF's file name, as the supplier will see it attached. */
  attachment: string
}

export const MAX_PROOF_FILES = 5
export const MAX_PROOF_BYTES = 20 * 1024 * 1024
export const PROOF_TYPES = ['application/pdf', 'image/png', 'image/jpeg'] as const

export const proofFormSchema = z.object({
  files: z
    .array(z.instanceof(File))
    .min(1, 'Attach the proof file.')
    .max(MAX_PROOF_FILES, `Attach at most ${MAX_PROOF_FILES} files.`)
    .refine(
      (files) =>
        files.every(
          (file) =>
            (PROOF_TYPES as readonly string[]).includes(file.type) && file.size <= MAX_PROOF_BYTES,
        ),
      'Proofs must be PDF, PNG or JPEG files under 20 MB.',
    ),
  note: z.string().trim().max(2000, 'Keep the note under 2,000 characters.'),
})
export type ProofFormValues = z.infer<typeof proofFormSchema>

export interface OrderDetail extends OrderRow {
  items: OrderLine[]
  proof: OrderProof | null
  supplier: OrderSupplier | null
  subtotal: number
  shippingTotal: number
  taxTotal: number
  discountTotal: number
  shippingMethod: string | null
  shippingAddress: OrderAddress | null
  billingAddress: OrderAddress | null
  paymentProvider: string | null
  fulfillments: OrderFulfillment[]
  /** The authorized payment still waiting for capture, if any. */
  capturablePaymentId: string | null
  /** Units not yet in any live fulfillment. */
  unfulfilledCount: number
  /** What the customer paid and got back; null until a payment is taken. */
  refunds: OrderRefunds | null
}

export interface OrderRefunds {
  captured: number
  refunded: number
  refundable: number
  /** Invoice payments are recorded only; the money goes back outside the shop. */
  byInvoice: boolean
}

// Mirrors the shop's own check, which stays the source of truth for what is left to refund.
export const refundFormSchema = z.object({
  amount: z
    .number({ error: 'Enter the amount to refund.' })
    .positive('Enter an amount above zero.')
    .multipleOf(0.01, 'Use whole cents.'),
  note: z.string().trim().max(1000, 'Keep the note under 1,000 characters.'),
})
export type RefundFormValues = z.infer<typeof refundFormSchema>

export interface OrderFulfillment {
  id: string
  createdAt: string
  shippedAt: string | null
  deliveredAt: string | null
  tracking: { number: string; url: string | null }[]
  /** The latest scan the shop's tracking job saw, for parcels sent with a tracked carrier. */
  carrierStatus: CarrierStatus | null
}

/** Carriers the shop's backend can follow; the empty value is any other courier or pickup. */
export const TRACKED_CARRIERS = { dhl: 'DHL', fedex: 'FedEx' } as const

export const carrierStatusSchema = z.object({
  carrier: z.enum(['dhl', 'fedex']),
  code: z.enum(['pre-transit', 'transit', 'delivered', 'failure', 'unknown']),
  description: z.string(),
  location: z.string().nullable(),
  checked_at: z.string(),
})
export type CarrierStatus = z.infer<typeof carrierStatusSchema>

// Both are optional: a local courier or pickup has no tracking, and the order still ships.
export const shipOrderSchema = z
  .object({
    trackingNumber: z.string().trim().max(100, 'Keep the tracking number under 100 characters.'),
    trackingUrl: z.union([
      z.literal(''),
      z.url({ protocol: /^https?$/, error: 'Enter a full link starting with https://.' }).max(500),
    ]),
    carrier: z.enum(['', 'dhl', 'fedex']),
  })
  .refine((values) => !values.carrier || values.trackingNumber, {
    path: ['trackingNumber'],
    error: 'Enter the tracking number so the shop can follow the parcel.',
  })
export type ShipOrderValues = z.infer<typeof shipOrderSchema>

const settingsAmount = (label: string) =>
  z
    .number({ error: `Enter the ${label}.` })
    .min(0, `The ${label} cannot be negative.`)
    .max(100_000, `The ${label} looks too high.`)

const businessDays = (label: string) =>
  z
    .number({ error: `Enter the ${label}.` })
    .int(`Use whole days for the ${label}.`)
    .min(1, `The ${label} must be at least 1 day.`)
    .max(60, `The ${label} looks too long.`)

// The storefront shows these until staff save their own; they match the original US shipping.
export const DEFAULT_DELIVERY_DAYS = {
  standard: { min: 5, max: 7 },
  rush: { min: 2, max: 3 },
} as const

// US store only for now; amounts are whole dollars and cents, as checkout charges them.
export const shopSettingsSchema = z
  .object({
    designFee: settingsAmount('design fee'),
    standardRate: settingsAmount('standard shipping rate'),
    standardDaysMin: businessDays('fastest standard delivery'),
    standardDaysMax: businessDays('slowest standard delivery'),
    freeOver: settingsAmount('free-shipping minimum').nullable(),
    rushRate: settingsAmount('rush shipping rate'),
    rushDaysMin: businessDays('fastest rush delivery'),
    rushDaysMax: businessDays('slowest rush delivery'),
  })
  .refine((v) => v.standardDaysMax >= v.standardDaysMin, {
    path: ['standardDaysMax'],
    message: 'The slowest standard delivery cannot be faster than the fastest.',
  })
  .refine((v) => v.rushDaysMax >= v.rushDaysMin, {
    path: ['rushDaysMax'],
    message: 'The slowest rush delivery cannot be faster than the fastest.',
  })
  .refine((v) => v.rushDaysMax <= v.standardDaysMax, {
    path: ['rushDaysMax'],
    message: 'Rush should arrive no later than standard.',
  })
export type ShopSettingsValues = z.infer<typeof shopSettingsSchema>

export const DISCOUNT_KINDS = ['percentage', 'fixed'] as const
export type DiscountKind = (typeof DISCOUNT_KINDS)[number]

// Codes are what customers type at checkout, so they stay short, upper case and unambiguous.
export const discountFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,30}$/, 'Use 3 to 30 letters, numbers, dashes or underscores.'),
    kind: z.enum(DISCOUNT_KINDS),
    value: z.number({ error: 'Enter the discount amount.' }).positive('Enter more than 0.'),
  })
  .refine((v) => v.kind !== 'percentage' || v.value <= 100, {
    path: ['value'],
    message: 'A percentage discount can be at most 100.',
  })
export type DiscountFormValues = z.infer<typeof discountFormSchema>

export interface DiscountRow {
  id: string
  code: string
  kind: DiscountKind
  value: number
  active: boolean
}

export interface SalesOverview {
  days: number
  orders: number
  revenue: number
  averageOrder: number
  topProducts: { title: string; units: number; revenue: number }[]
}

export const businessCustomerSchema = z.object({
  email: z.email('Enter the email the customer signs in with.').trim().toLowerCase(),
})
export type BusinessCustomerValues = z.infer<typeof businessCustomerSchema>

export interface BusinessCustomer {
  id: string
  email: string
  name: string | null
  company: string | null
}
