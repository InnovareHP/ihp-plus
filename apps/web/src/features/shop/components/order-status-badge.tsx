import { Badge, VisuallyHidden } from '@mantine/core'
import type { StatusLook } from '../order-status'

export interface OrderStatusBadgeProps {
  look: StatusLook
  /** Read before the label, e.g. "Payment", so a badge on its own still says what it is about. */
  kind?: string
}

export function OrderStatusBadge({ look, kind }: OrderStatusBadgeProps) {
  return (
    <Badge color={look.color} variant="light">
      {kind ? <VisuallyHidden>{kind}: </VisuallyHidden> : null}
      {look.label}
    </Badge>
  )
}
