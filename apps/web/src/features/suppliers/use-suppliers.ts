'use client'

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { track } from '@/lib/analytics'
import { announceFailure, announceSuccess } from '@/lib/announce'
import {
  deleteShopSupplier,
  listShopSuppliers,
  saveShopSupplier,
  suggestSupplierAddresses,
  uploadSupplierContract,
  type Result,
} from './actions'
import { supplierEvents } from './events'
import { supplierKeys } from './query-keys'
import { supplierOf, type Supplier, type SupplierFormValues } from './schema'

async function unwrap<T>(result: Promise<Result<T>>) {
  const settled = await result
  if (!settled.ok) throw new Error(settled.message)
  return settled.data
}

const byName = (a: Supplier, b: Supplier) =>
  a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })

export function useSuppliers() {
  return useQuery({
    queryKey: supplierKeys.list(),
    queryFn: () => unwrap(listShopSuppliers()),
    staleTime: 60 * 1000,
  })
}

export function useSaveSupplier() {
  const queryClient = useQueryClient()
  const key = supplierKeys.list()
  return useMutation({
    mutationFn: ({ id, values }: { id: string | null; values: SupplierFormValues }) =>
      unwrap(saveShopSupplier(id, values)),
    onMutate: async ({ id, values }) => {
      track(supplierEvents.saveStarted, { isNew: id === null })
      // An in-flight refetch would overwrite the optimistic row when it lands.
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<Supplier[]>(key)
      const row = supplierOf(id ?? `temp_${crypto.randomUUID()}`, values)
      queryClient.setQueryData<Supplier[]>(key, (old = []) =>
        (id ? old.map((s) => (s.id === id ? row : s)) : [...old, row]).sort(byName),
      )
      return { previous }
    },
    onError: (error: Error, _vars, context) => {
      queryClient.setQueryData(key, context?.previous)
      track(supplierEvents.saveFailed, { reason: error.message })
    },
    onSuccess: (saved, { id }) => {
      track(id ? supplierEvents.updated : supplierEvents.created, { supplierId: saved.id })
      announceSuccess(id ? `${saved.name} saved.` : `${saved.name} added to your suppliers.`)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient()
  const key = supplierKeys.list()
  return useMutation({
    mutationFn: (supplier: Supplier) => unwrap(deleteShopSupplier(supplier.id)),
    onMutate: async (supplier) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<Supplier[]>(key)
      queryClient.setQueryData<Supplier[]>(key, (old = []) =>
        old.filter((s) => s.id !== supplier.id),
      )
      return { previous }
    },
    onError: (error: Error, supplier, context) => {
      queryClient.setQueryData(key, context?.previous)
      announceFailure(`${error.message} ${supplier.name} is back on the list.`)
      track(supplierEvents.deleteFailed, { reason: error.message })
    },
    onSuccess: (_data, supplier) => {
      track(supplierEvents.deleted, { supplierId: supplier.id })
      announceSuccess(`${supplier.name} deleted.`)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}

export function useUploadContract() {
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.set('file', file)
      return unwrap(uploadSupplierContract(form))
    },
    onSuccess: () => track(supplierEvents.contractUploaded),
    onError: (error: Error) =>
      track(supplierEvents.contractUploadFailed, { reason: error.message }),
  })
}

/** Suggestions for an address being typed; `text` should already be debounced. */
export function useAddressSuggestions(text: string) {
  const query = text.trim()
  return useQuery({
    queryKey: supplierKeys.addresses(query),
    queryFn: () => unwrap(suggestSupplierAddresses(query)),
    enabled: query.length >= 3,
    staleTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  })
}
