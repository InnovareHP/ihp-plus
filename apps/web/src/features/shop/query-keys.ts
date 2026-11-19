export const shopKeys = {
  all: ['shop'] as const,
  products: () => [...shopKeys.all, 'products'] as const,
  categories: () => [...shopKeys.all, 'categories'] as const,
}
