'use client'

import type { OrderDetail } from '../schema'
import { useOrderAction } from '../use-shop'
import { RefundForm } from './refund-form'

export interface OrderRefundPanelProps {
  order: Pick<OrderDetail, 'id' | 'displayId' | 'currency'> & {
    refunds: NonNullable<OrderDetail['refunds']>
  }
}

export function OrderRefundPanel({ order }: OrderRefundPanelProps) {
  const action = useOrderAction(order.id)
  const failed = action.isError && action.variables?.kind === 'refund'
  return (
    <RefundForm
      refunds={order.refunds}
      currency={order.currency}
      displayId={order.displayId}
      pending={action.isPending}
      error={failed ? (action.error?.message ?? null) : null}
      onRefund={(values, attemptKey) => action.mutateAsync({ kind: 'refund', values, attemptKey })}
    />
  )
}
