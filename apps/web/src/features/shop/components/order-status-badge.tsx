import { Badge, VisuallyHidden } from '@mantine/core'
import type { ReactNode } from 'react'
import type { StatusLook } from '../order-status'

export interface OrderStatusBadgeProps {
  look: StatusLook
  /** Read before the label, e.g. "Payment", so a badge on its own still says what it is about. */
  kind?: string
  rightSection?: ReactNode
}

// The dot carries the colour and the text stays body ink, so every status reads AA in both themes.
export function OrderStatusBadge({ look, kind, rightSection }: OrderStatusBadgeProps) {
  return (
    <Badge
      color={look.color}
      variant="dot"
      size="lg"
      radius="xl"
      tt="none"
      fw={500}
      rightSection={rightSection}
    >
      {kind ? <VisuallyHidden>{kind}: </VisuallyHidden> : null}
      {look.label}
    </Badge>
  )
}
