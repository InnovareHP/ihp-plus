import type { OrderQuery } from './schema'

export const shopKeys = {
  all: ['shop'] as const,
  products: () => [...shopKeys.all, 'products'] as const,
  categories: () => [...shopKeys.all, 'categories'] as const,
  orders: (query: OrderQuery) => [...shopKeys.all, 'orders', query] as const,
  settings: () => [...shopKeys.all, 'settings'] as const,
  discounts: () => [...shopKeys.all, 'discounts'] as const,
  sales: () => [...shopKeys.all, 'sales'] as const,
  businessCustomers: () => [...shopKeys.all, 'business-customers'] as const,
  supplierEmail: (orderId: string) => [...shopKeys.all, 'supplier-email', orderId] as const,
}
