export const supplierKeys = {
  all: ['suppliers'] as const,
  list: () => [...supplierKeys.all, 'list'] as const,
  addresses: (text: string) => [...supplierKeys.all, 'addresses', text] as const,
}
