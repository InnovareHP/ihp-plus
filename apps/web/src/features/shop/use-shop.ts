'use client'

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { track } from '@/lib/analytics'
import { announceFailure, announceSuccess } from '@/lib/announce'
import { shopProductRoute } from '@/lib/routes'
import {
  cancelShopOrder,
  captureShopPayment,
  createShopProduct,
  deleteShopProduct,
  listShopCategories,
  listShopOrders,
  listShopProducts,
  markShopOrderDelivered,
  sendShopProof,
  shipShopOrder,
  refundShopOrder,
  startShopPrinting,
  assignShopSupplier,
  previewShopSupplierEmail,
  sendShopSupplierEmail,
  addShopBusinessCustomer,
  createShopDiscount,
  listShopBusinessCustomers,
  removeShopBusinessCustomer,
  getShopSalesOverview,
  getShopSettings,
  listShopDiscounts,
  setShopDiscountActive,
  updateShopProduct,
  updateShopSettings,
  uploadShopImages,
} from './actions'
import { shopEvents } from './events'
import { shopKeys } from './query-keys'
import type {
  BusinessCustomer,
  DiscountFormValues,
  DiscountRow,
  OrderQuery,
  ProductFormInput,
  ProductRow,
  RefundFormValues,
  ShipOrderValues,
  ShopSettingsValues,
  SendSupplierValues,
} from './schema'

async function unwrap<T>(result: Promise<{ ok: true; data: T } | { ok: false; message: string }>) {
  const settled = await result
  if (!settled.ok) throw new Error(settled.message)
  return settled.data
}

export function useShopProducts() {
  return useQuery({
    queryKey: shopKeys.products(),
    queryFn: () => unwrap(listShopProducts()),
    staleTime: 30 * 1000,
  })
}

export function useDeleteProduct() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => unwrap(deleteShopProduct(id)),
    onSuccess: ({ id }) => {
      client.setQueryData<ProductRow[]>(shopKeys.products(), (rows) =>
        rows?.filter((row) => row.id !== id),
      )
      announceSuccess('Product deleted. The storefront may take a minute to update.')
    },
    onSettled: () => client.invalidateQueries({ queryKey: shopKeys.products() }),
  })
}

export function useShopOrders(query: OrderQuery) {
  return useQuery({
    queryKey: shopKeys.orders(query),
    queryFn: () => unwrap(listShopOrders(query)),
    placeholderData: keepPreviousData,
    // New orders arrive while the tab is open, so the list refreshes itself every minute.
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  })
}

export function useShopCategories() {
  return useQuery({
    queryKey: shopKeys.categories(),
    queryFn: () => unwrap(listShopCategories()),
    staleTime: 5 * 60 * 1000,
  })
}

export interface SaveProductVariables {
  values: ProductFormInput
  newImages: File[]
}

// Carries the images already uploaded when the save after them fails, so a retry does not resend them.
export class SaveProductError extends Error {
  constructor(
    message: string,
    readonly images: { url: string }[],
  ) {
    super(message)
  }
}

// Not optimistic: Medusa builds the variants and hands out the id, and the form page shows the
// result rather than a list row, so there is no cached value to move ahead of the server.
export function useSaveProduct(productId?: string) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const failed = productId ? shopEvents.productSaveFailed : shopEvents.productCreateFailed

  return useMutation({
    mutationFn: async ({ values, newImages }: SaveProductVariables) => {
      const formData = new FormData()
      newImages.forEach((file) => formData.append('images', file))
      const uploaded = newImages.length ? await unwrap(uploadShopImages(formData)) : []
      const input = { ...values, images: [...(values.images ?? []), ...uploaded] }
      try {
        const { id } = await unwrap(
          productId ? updateShopProduct(productId, input) : createShopProduct(input),
        )
        return { id, images: input.images }
      } catch (error) {
        throw new SaveProductError((error as Error).message, input.images)
      }
    },
    onMutate: () => {
      if (!productId) track(shopEvents.productCreateStarted)
    },
    onSuccess: ({ id }) => {
      if (productId) {
        track(shopEvents.productSaved, { productId: id })
        announceSuccess('Product saved. The shop shows the new prices now.')
        router.refresh()
      } else {
        track(shopEvents.productCreated, { productId: id })
        router.push(shopProductRoute(id))
      }
    },
    // The form shows the reason above its fields, so there is no toast here.
    onError: (error: Error) => track(failed, { reason: error.message }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: shopKeys.products() }),
  })
}

export type OrderAction =
  | { kind: 'capture' }
  | { kind: 'ship'; values: ShipOrderValues }
  | { kind: 'deliver'; fulfillmentId: string }
  | { kind: 'cancel' }
  | { kind: 'proof'; formData: FormData }
  | { kind: 'printing' }
  | { kind: 'supplier'; supplierId: string | null }
  | { kind: 'sendSupplier'; values: SendSupplierValues }
  | { kind: 'refund'; values: RefundFormValues; attemptKey: string }

const ORDER_ACTION_DONE: Record<OrderAction['kind'], string> = {
  capture: 'Payment captured.',
  ship: 'Marked as shipped. The shop emails the customer their tracking details.',
  deliver: 'Marked as delivered. The shop emails the customer.',
  cancel: 'Order canceled. Any payment taken is refunded, and the shop emails the customer.',
  proof: 'Proof sent. The shop emails the customer a link to approve it.',
  printing: 'Marked as printing. The customer sees it on their order page.',
  supplier: 'Supplier saved on this order.',
  sendSupplier: 'Order PDF emailed to the supplier. Their reply comes to the shop inbox.',
  refund: 'Refunded. The shop emails the customer.',
}

function runOrderAction(orderId: string, action: OrderAction) {
  switch (action.kind) {
    case 'capture':
      return captureShopPayment(orderId)
    case 'ship':
      return shipShopOrder(orderId, action.values)
    case 'deliver':
      return markShopOrderDelivered(orderId, action.fulfillmentId)
    case 'cancel':
      return cancelShopOrder(orderId)
    case 'proof':
      return sendShopProof(orderId, action.formData)
    case 'printing':
      return startShopPrinting(orderId)
    case 'supplier':
      return assignShopSupplier(orderId, action.supplierId)
    case 'sendSupplier':
      return sendShopSupplierEmail(orderId, action.values)
    case 'refund':
      return refundShopOrder(orderId, action.values, action.attemptKey)
  }
}

// Not optimistic: Medusa decides the resulting payment and fulfillment states, and the page is a
// server render, so it refreshes from the shop once the action lands.
export function useOrderAction(orderId: string) {
  const router = useRouter()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (action: OrderAction) => unwrap(runOrderAction(orderId, action)),
    onMutate: (action) => track(shopEvents.orderActionStarted, { orderId, action: action.kind }),
    onSuccess: (_data, action) => {
      track(shopEvents.orderActionSucceeded, { orderId, action: action.kind })
      announceSuccess(ORDER_ACTION_DONE[action.kind])
      router.refresh()
    },
    onError: (error: Error, action) =>
      track(shopEvents.orderActionFailed, { orderId, action: action.kind, reason: error.message }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: shopKeys.all }),
  })
}

export function useShopSettings() {
  return useQuery({
    queryKey: shopKeys.settings(),
    queryFn: () => unwrap(getShopSettings()),
    staleTime: 60 * 1000,
  })
}

// Not optimistic: the form already shows the values being saved, so only the outcome is new.
export function useSaveShopSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: ShopSettingsValues) => unwrap(updateShopSettings(values)),
    onSuccess: () => {
      track(shopEvents.settingsSaved)
      announceSuccess('Shop settings saved. The shop uses the new prices now.')
    },
    onError: (error: Error) => track(shopEvents.settingsSaveFailed, { reason: error.message }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: shopKeys.settings() }),
  })
}

export function useShopDiscounts() {
  return useQuery({
    queryKey: shopKeys.discounts(),
    queryFn: () => unwrap(listShopDiscounts()),
    staleTime: 30 * 1000,
  })
}

export function useCreateDiscount() {
  const queryClient = useQueryClient()
  const key = shopKeys.discounts()
  return useMutation({
    mutationFn: (values: DiscountFormValues) => unwrap(createShopDiscount(values)),
    onMutate: async (values) => {
      // An in-flight refetch would overwrite the optimistic row when it lands.
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<DiscountRow[]>(key)
      const row: DiscountRow = { id: `temp_${crypto.randomUUID()}`, ...values, active: true }
      queryClient.setQueryData<DiscountRow[]>(key, (old) => [row, ...(old ?? [])])
      return { previous }
    },
    onError: (error: Error, _values, context) => {
      queryClient.setQueryData(key, context?.previous)
      track(shopEvents.discountCreateFailed, { reason: error.message })
    },
    onSuccess: (row) => {
      track(shopEvents.discountCreated, { discountId: row.id })
      announceSuccess(`Discount ${row.code} is live at checkout.`)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}

export function useToggleDiscount() {
  const queryClient = useQueryClient()
  const key = shopKeys.discounts()
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      unwrap(setShopDiscountActive(id, active)),
    onMutate: async ({ id, active }) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<DiscountRow[]>(key)
      queryClient.setQueryData<DiscountRow[]>(key, (old) =>
        (old ?? []).map((row) => (row.id === id ? { ...row, active } : row)),
      )
      return { previous }
    },
    onError: (error: Error, _vars, context) => {
      queryClient.setQueryData(key, context?.previous)
      announceFailure(`${error.message} The discount is back to how it was.`)
      track(shopEvents.discountToggleFailed, { reason: error.message })
    },
    onSuccess: (_data, { id, active }) =>
      track(shopEvents.discountToggled, { discountId: id, active }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}

export function useSalesOverview() {
  return useQuery({
    queryKey: shopKeys.sales(),
    queryFn: () => unwrap(getShopSalesOverview()),
    staleTime: 5 * 60 * 1000,
  })
}

export function useBusinessCustomers() {
  return useQuery({
    queryKey: shopKeys.businessCustomers(),
    queryFn: () => unwrap(listShopBusinessCustomers()),
    staleTime: 60 * 1000,
  })
}

export function useAddBusinessCustomer() {
  const queryClient = useQueryClient()
  const key = shopKeys.businessCustomers()
  return useMutation({
    mutationFn: (email: string) => unwrap(addShopBusinessCustomer(email)),
    onMutate: async (email) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<BusinessCustomer[]>(key)
      const row: BusinessCustomer = {
        id: `temp_${crypto.randomUUID()}`,
        email: email.trim().toLowerCase(),
        name: null,
        company: null,
      }
      queryClient.setQueryData<BusinessCustomer[]>(key, (old) => [row, ...(old ?? [])])
      return { previous }
    },
    onError: (error: Error, _email, context) => {
      queryClient.setQueryData(key, context?.previous)
      track(shopEvents.businessCustomerAddFailed, { reason: error.message })
    },
    onSuccess: (row) => {
      track(shopEvents.businessCustomerAdded, { customerId: row.id })
      announceSuccess(`${row.email} can now pay by invoice.`)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}

export function useRemoveBusinessCustomer() {
  const queryClient = useQueryClient()
  const key = shopKeys.businessCustomers()
  return useMutation({
    mutationFn: (id: string) => unwrap(removeShopBusinessCustomer(id)),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<BusinessCustomer[]>(key)
      queryClient.setQueryData<BusinessCustomer[]>(key, (old) =>
        (old ?? []).filter((c) => c.id !== id),
      )
      return { previous }
    },
    onError: (error: Error, _id, context) => {
      queryClient.setQueryData(key, context?.previous)
      announceFailure(`${error.message} The customer is back on the list.`)
      track(shopEvents.businessCustomerRemoveFailed, { reason: error.message })
    },
    onSuccess: (_data, id) => track(shopEvents.businessCustomerRemoved, { customerId: id }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}

/** The supplier email as the shop would send it, built fresh each time the preview opens. */
export function useSupplierEmailPreview(orderId: string) {
  return useQuery({
    queryKey: shopKeys.supplierEmail(orderId),
    queryFn: () => unwrap(previewShopSupplierEmail(orderId)),
    staleTime: 0,
    gcTime: 0,
  })
}
