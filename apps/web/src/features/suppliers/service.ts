import { shop } from '@/lib/shop'
import type { Supplier, SupplierFormValues } from './schema'

// Blank form strings travel as null so the shop stores "not set" rather than an empty value.
function bodyOf(values: SupplierFormValues) {
  const blank = (value: string) => value.trim() || null
  return {
    ...values,
    phone: blank(values.phone),
    contract_id: blank(values.contract_id),
    contract_name: blank(values.contract_name),
    contract_start: blank(values.contract_start),
    contract_end: blank(values.contract_end),
    notes: blank(values.notes),
  }
}

export async function listSuppliers() {
  const { suppliers } = await shop.client.fetch<{ suppliers: Supplier[] }>('/admin/suppliers', {
    cache: 'no-store',
  })
  return suppliers
}

export async function createSupplier(values: SupplierFormValues) {
  const { supplier } = await shop.client.fetch<{ supplier: Supplier }>('/admin/suppliers', {
    method: 'POST',
    body: bodyOf(values),
  })
  return supplier
}

export async function updateSupplier(id: string, values: SupplierFormValues) {
  const { supplier } = await shop.client.fetch<{ supplier: Supplier }>(
    `/admin/suppliers/${encodeURIComponent(id)}`,
    { method: 'POST', body: bodyOf(values) },
  )
  return supplier
}

export async function deleteSupplier(id: string) {
  await shop.client.fetch(`/admin/suppliers/${encodeURIComponent(id)}`, { method: 'DELETE' })
  return { id }
}

/** Stores the contract in the shop's database, where only the admin API can read it. */
export async function uploadContract(file: File) {
  const data = Buffer.from(await file.arrayBuffer()).toString('base64')
  return shop.client.fetch<{ id: string; name: string }>('/admin/supplier-contracts', {
    method: 'POST',
    body: { name: file.name.slice(0, 200), data },
  })
}

export async function readContract(contractId: string) {
  const { name, mime, data } = await shop.client.fetch<{
    name: string
    mime: string
    data: string
  }>(`/admin/supplier-contracts/${encodeURIComponent(contractId)}`, { cache: 'no-store' })
  return { name, mime, content: Buffer.from(data, 'base64') }
}

/** Address suggestions from the shop's lookup, which checkout uses too. */
export async function suggestAddresses(text: string) {
  const { suggestions } = await shop.client.fetch<{ suggestions: { id: string; label: string }[] }>(
    '/admin/places',
    { query: { q: text }, cache: 'no-store' },
  )
  return suggestions.map(({ label }) => label)
}
