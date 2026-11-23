import { Stack, Text } from '@mantine/core'
import type { OrderAddress as Address } from '../schema'

export interface OrderAddressProps {
  address: Address | null
  /** Said instead of the address when the order has none, e.g. for a pickup. */
  missing: string
}

export function OrderAddress({ address, missing }: OrderAddressProps) {
  if (!address) {
    return (
      <Text size="sm" c="dimmed">
        {missing}
      </Text>
    )
  }

  return (
    <Stack gap={2} component="address" fs="normal">
      {address.name ? (
        <Text size="sm" fw={500}>
          {address.name}
        </Text>
      ) : null}
      {address.company ? <Text size="sm">{address.company}</Text> : null}
      {address.lines.map((line) => (
        <Text key={line} size="sm">
          {line}
        </Text>
      ))}
      {address.phone ? (
        <Text size="sm" c="dimmed">
          {address.phone}
        </Text>
      ) : null}
    </Stack>
  )
}
