import type { EventName } from '@/lib/analytics'

export const supplierEvents = {
  saveStarted: 'suppliers.supplier.save_started',
  created: 'suppliers.supplier.created',
  updated: 'suppliers.supplier.updated',
  saveFailed: 'suppliers.supplier.save_failed',
  deleted: 'suppliers.supplier.deleted',
  deleteFailed: 'suppliers.supplier.delete_failed',
  contractUploaded: 'suppliers.contract.uploaded',
  contractUploadFailed: 'suppliers.contract.upload_failed',
} as const satisfies Record<string, EventName>
