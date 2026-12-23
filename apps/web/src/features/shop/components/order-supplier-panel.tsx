'use client'

import { Text } from '@mantine/core'
import { useState } from 'react'
import { isUnderway, type SupplierPanelOrder } from '../order-supplier'
import { OrderSupplierPicked } from './order-supplier-picked'
import { OrderSupplierPicker } from './order-supplier-picker'

export interface OrderSupplierPanelProps {
  order: SupplierPanelOrder
}

/** Picks the one supplier an approved order goes to, showing what that supplier needs. */
export function OrderSupplierPanel({ order }: OrderSupplierPanelProps) {
  const [changing, setChanging] = useState(false)

  if (order.status === 'canceled') {
    return <Text size="sm">This order was canceled, so it goes to no supplier.</Text>
  }
  if (order.proof?.status !== 'approved') {
    return <Text size="sm">Pick a supplier once the customer approves the proof.</Text>
  }
  // Matches the shop's rule; an order already sent can still be resent below.
  if (!order.supplier?.sent_at && isUnderway(order)) {
    return (
      <Text size="sm">
        This order is already printing or shipped, so it no longer goes to a supplier.
      </Text>
    )
  }
  if (order.supplier && !changing) {
    return <OrderSupplierPicked order={order} onChange={() => setChanging(true)} />
  }
  return <OrderSupplierPicker order={order} onDone={() => setChanging(false)} />
}
