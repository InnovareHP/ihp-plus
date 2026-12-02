'use client'

import { Alert, Button, Skeleton, Stack, Switch, Table, Text } from '@mantine/core'
import type { DiscountRow } from '../schema'
import { useCreateDiscount, useShopDiscounts, useToggleDiscount } from '../use-shop'
import { DiscountForm } from './discount-form'

const amountOf = (row: DiscountRow) =>
  row.kind === 'percentage'
    ? `${row.value}% off`
    : `${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(row.value)} off`

export function DiscountsPanel() {
  const discounts = useShopDiscounts()
  const create = useCreateDiscount()
  const toggle = useToggleDiscount()

  return (
    <Stack gap="xl">
      <DiscountForm
        error={create.isError ? create.error.message : null}
        onCreate={(values) => create.mutateAsync(values)}
      />
      {discounts.isPending ? (
        <Stack gap="xs" aria-busy="true" aria-label="Loading discounts">
          <Skeleton height={36} />
          <Skeleton height={36} />
        </Stack>
      ) : discounts.isError ? (
        <Alert color="red" role="alert" title="Could not load the discounts">
          <Stack gap="xs" align="flex-start">
            <Text size="sm">{discounts.error.message}</Text>
            <Button size="xs" variant="light" onClick={() => discounts.refetch()}>
              Try again
            </Button>
          </Stack>
        </Alert>
      ) : discounts.data.length === 0 ? (
        <Text size="sm">Create a code above to offer customers money off at checkout.</Text>
      ) : (
        <Table.ScrollContainer minWidth={420}>
          <Table aria-label="Discount codes" verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th scope="col">Code</Table.Th>
                <Table.Th scope="col">Discount</Table.Th>
                <Table.Th scope="col">Active</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {discounts.data.map((row) => (
                <Table.Tr key={row.id} opacity={row.id.startsWith('temp_') ? 0.6 : 1}>
                  <Table.Th scope="row" fw={600} ff="monospace">
                    {row.code}
                  </Table.Th>
                  <Table.Td>{amountOf(row)}</Table.Td>
                  <Table.Td>
                    <Switch
                      aria-label={`${row.code} active`}
                      checked={row.active}
                      disabled={row.id.startsWith('temp_')}
                      onChange={(event) =>
                        toggle.mutate({ id: row.id, active: event.currentTarget.checked })
                      }
                    />
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      )}
    </Stack>
  )
}
