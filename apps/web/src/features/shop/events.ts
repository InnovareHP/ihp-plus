import type { EventName } from '@/lib/analytics'

export const shopEvents = {
  productCreateStarted: 'shop.product.create_started',
  productCreated: 'shop.product.created',
  productCreateFailed: 'shop.product.create_failed',
  productSaved: 'shop.product.saved',
  productSaveFailed: 'shop.product.save_failed',
} as const satisfies Record<string, EventName>
