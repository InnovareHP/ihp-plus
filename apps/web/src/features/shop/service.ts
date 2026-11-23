import { shop } from '@/lib/shop'
import { choiceKey, DEFAULT_OPTION, variantsFor } from './pricing'
import {
  pricingMetadataSchema,
  type CategoryOption,
  type PriceTier,
  type ProductDetail,
  type ProductFormValues,
  type ProductOption,
  type ProductRow,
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

export async function uploadImages(files: File[]) {
  const { files: uploaded } = (await shop.admin.upload.create({ files })) as {
    files: { url: string }[]
  }
  return uploaded.map(({ url }) => ({ url }))
}
