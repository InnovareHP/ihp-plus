import { createHmac, timingSafeEqual } from 'node:crypto'
import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'

// Kept on the store's metadata like the design fees, so opting out needs no new table.
const OPT_OUTS_KEY = 'ihp_email_opt_outs'

export const normalizeEmail = (email: string) => email.trim().toLowerCase()

// The cookie secret is already required in production, so links cannot be forged there.
const signature = (email: string) =>
  createHmac('sha256', process.env.SHOP_COOKIE_SECRET || 'supersecret')
    .update(`email-opt-out:${email}`)
    .digest('base64url')

/** A link token that names one address and proves this shop issued it. */
export function optOutToken(email: string) {
  const normalized = normalizeEmail(email)
  return `${Buffer.from(normalized).toString('base64url')}.${signature(normalized)}`
}

export function emailFromOptOutToken(token: unknown): string | null {
  if (typeof token !== 'string' || token.length > 600) return null
  const [encoded, given] = token.split('.')
  if (!encoded || !given) return null
  const email = normalizeEmail(Buffer.from(encoded, 'base64url').toString('utf8'))
  const expected = Buffer.from(signature(email))
  const actual = Buffer.from(given)
  if (!email.includes('@') || expected.length !== actual.length) return null
  return timingSafeEqual(expected, actual) ? email : null
}

export function unsubscribeUrl(email: string, countryCode?: string | null) {
  const base = (process.env.SHOP_STOREFRONT_URL ?? 'http://localhost:8000').replace(/\/$/, '')
  return `${base}/${countryCode || 'us'}/unsubscribe?t=${optOutToken(email)}`
}

async function loadStore(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [store],
  } = await query.graph({ entity: 'store', fields: ['id', 'metadata'] })
  return store as { id: string; metadata?: Record<string, unknown> | null } | undefined
}

export async function loadOptOuts(container: MedusaContainer) {
  const saved = (await loadStore(container))?.metadata?.[OPT_OUTS_KEY]
  return new Set(
    Array.isArray(saved) ? saved.filter((e): e is string => typeof e === 'string') : [],
  )
}

export async function addOptOut(container: MedusaContainer, email: string) {
  const store = await loadStore(container)
  if (!store) throw new Error('The shop has no store record.')
  const optOuts = await loadOptOuts(container)
  if (optOuts.has(email)) return
  await container.resolve(Modules.STORE).updateStores(store.id, {
    metadata: { ...store.metadata, [OPT_OUTS_KEY]: [...optOuts, email] },
  })
}
