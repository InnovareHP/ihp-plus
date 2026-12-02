import type { EventName } from '@/lib/analytics'

export const shopEvents = {
  productCreateStarted: 'shop.product.create_started',
  productCreated: 'shop.product.created',
  productCreateFailed: 'shop.product.create_failed',
  productSaved: 'shop.product.saved',
  productSaveFailed: 'shop.product.save_failed',
  orderActionStarted: 'shop.order.action_started',
  orderActionSucceeded: 'shop.order.action_succeeded',
  orderActionFailed: 'shop.order.action_failed',
  settingsSaved: 'shop.settings.saved',
  settingsSaveFailed: 'shop.settings.save_failed',
} as const satisfies Record<string, EventName>
