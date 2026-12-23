'use server'

import { canManageOrganization, membershipOf, requireOnboarded } from '@/lib/auth-guard'
import { isShopConfigured } from '@/lib/shop'
import { CONTRACT_TYPES, MAX_CONTRACT_BYTES, supplierFormSchema, type Supplier } from './schema'
import {
  createSupplier,
  deleteSupplier,
  listSuppliers,
  suggestAddresses,
  updateSupplier,
  uploadContract,
} from './service'

export type Result<T> = { ok: true; data: T } | { ok: false; message: string }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Only admins reach a supplier, and the shop's answer is only logged; the admin sees a sentence.
async function guarded<T>(work: () => Promise<T>, failure: string): Promise<Result<T>> {
  const { profile } = await requireOnboarded()
  if (!canManageOrganization(membershipOf(profile))) {
    return { ok: false, message: 'Only admins can manage suppliers.' }
  }
  if (!isShopConfigured()) {
    return { ok: false, message: 'The shop is not connected, so suppliers cannot be loaded.' }
  }
  try {
    return { ok: true, data: await work() }
  } catch (error) {
    console.error('[suppliers]', error)
    const { status, message } = error as { status?: number; message?: string }
    if (status === 404) return { ok: false, message: 'That supplier no longer exists. Refresh.' }
    if (status === 400 && message) return { ok: false, message: `${failure} ${message}` }
    return { ok: false, message: `${failure} Check your connection and try again.` }
  }
}

export async function listShopSuppliers(): Promise<Result<Supplier[]>> {
  return guarded(listSuppliers, 'Could not load the suppliers.')
}

export async function saveShopSupplier(
  id: string | null,
  input: unknown,
): Promise<Result<Supplier>> {
  const parsed = supplierFormSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: 'Check the highlighted fields and try again.' }
  if (id !== null && !UUID.test(id))
    return { ok: false, message: 'That supplier no longer exists.' }
  return guarded(
    () => (id ? updateSupplier(id, parsed.data) : createSupplier(parsed.data)),
    'Could not save the supplier.',
  )
}

export async function deleteShopSupplier(id: string): Promise<Result<{ id: string }>> {
  if (!UUID.test(id)) return { ok: false, message: 'That supplier no longer exists.' }
  return guarded(() => deleteSupplier(id), 'Could not delete the supplier.')
}

export async function uploadSupplierContract(
  formData: FormData,
): Promise<Result<{ id: string; name: string }>> {
  const file = formData.get('file')
  if (!(file instanceof File) || !file.size)
    return { ok: false, message: 'Choose a contract file.' }
  if (!CONTRACT_TYPES.split(',').includes(file.type)) {
    return { ok: false, message: 'Upload the contract as a PDF, PNG or JPEG.' }
  }
  if (file.size > MAX_CONTRACT_BYTES) {
    return { ok: false, message: 'Keep the contract under 10 MB.' }
  }
  return guarded(() => uploadContract(file), 'Could not upload the contract.')
}

export async function suggestSupplierAddresses(text: string): Promise<Result<string[]>> {
  const query = typeof text === 'string' ? text.trim() : ''
  if (query.length < 3 || query.length > 120) return { ok: true, data: [] }
  return guarded(() => suggestAddresses(query), 'Could not look up addresses.')
}
