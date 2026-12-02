import type { ShopEmail } from './email'
import { escape, layout } from './order-emails'

export type AbandonedCart = {
  id: string
  email: string
  country_code?: string | null
  items: { title: string; quantity: number }[]
}

export function cartRecoveryUrl(cart: Pick<AbandonedCart, 'id' | 'country_code'>) {
  const base = (process.env.SHOP_STOREFRONT_URL ?? 'http://localhost:8000').replace(/\/$/, '')
  return `${base}/${cart.country_code || 'us'}/cart/recover/${cart.id}`
}

export function abandonedCartEmail(cart: AbandonedCart): ShopEmail {
  const url = cartRecoveryUrl(cart)
  const lines = cart.items.map((i) => `${i.quantity.toLocaleString('en-US')} × ${i.title}`)
  const body = 'You left these in your cart. They are saved, and your design is still attached.'
  return {
    to: cart.email,
    subject: 'Your print order is waiting',
    html: layout('Your print order is waiting', ['Hi,', body, lines.map(escape).join('<br>')], {
      label: 'Finish your order',
      url,
    }),
    text: ['Hi,', '', body, '', ...lines, '', `Finish your order: ${url}`].join('\n'),
  }
}
