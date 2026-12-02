'use client'

import { Group, Image, Stack, Table, Text } from '@mantine/core'
import { formatMoney } from '../order-status'
import type { OrderDetail } from '../schema'
import { OrderLineDesign } from './order-line-design'

export interface OrderItemsTableProps {
  order: Pick<
    OrderDetail,
    | 'items'
    | 'currency'
    | 'subtotal'
    | 'shippingTotal'
    | 'taxTotal'
    | 'discountTotal'
    | 'total'
    | 'shippingMethod'
  >
}

// Mantine's Table.* parts are client references, so this table is a client leaf.
export function OrderItemsTable({ order }: OrderItemsTableProps) {
  const money = (amount: number) => formatMoney(amount, order.currency)
  const totals: [string, number][] = [
    ['Subtotal', order.subtotal],
    ...(order.discountTotal ? ([['Discount', -order.discountTotal]] as [string, number][]) : []),
    [order.shippingMethod ? `Shipping · ${order.shippingMethod}` : 'Shipping', order.shippingTotal],
    ['Tax', order.taxTotal],
  ]

  return (
    <Table.ScrollContainer minWidth={560}>
      <Table aria-label="Items in this order" verticalSpacing="sm" withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th scope="col">Item</Table.Th>
            <Table.Th scope="col" ta="right" w={100}>
              Quantity
            </Table.Th>
            <Table.Th scope="col" ta="right" w={130}>
              Unit price
            </Table.Th>
            <Table.Th scope="col" ta="right" w={130}>
              Line total
            </Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {order.items.map((item) => (
            <Table.Tr key={item.id}>
              <Table.Th scope="row" fw={400}>
                <Group gap="sm" wrap="nowrap">
                  {item.thumbnail ? (
                    <Image src={item.thumbnail} alt="" w={44} h={44} radius="sm" fit="cover" />
                  ) : null}
                  <Stack gap={0}>
                    <Text size="sm" fw={500}>
                      {item.title}
                    </Text>
                    {item.choices ? (
                      <Text size="xs" c="dimmed">
                        {item.choices}
                      </Text>
                    ) : null}
                    {item.design ? <OrderLineDesign design={item.design} /> : null}
                  </Stack>
                </Group>
              </Table.Th>
              <Table.Td ta="right">{item.quantity.toLocaleString('en-US')}</Table.Td>
              <Table.Td ta="right">{formatMoney(item.unitPrice, order.currency, true)}</Table.Td>
              <Table.Td ta="right">{money(item.total)}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
        <Table.Tfoot>
          {totals.map(([label, amount]) => (
            <Table.Tr key={label}>
              <Table.Th scope="row" colSpan={3} ta="right" fw={400}>
                {label}
              </Table.Th>
              <Table.Td ta="right">{money(amount)}</Table.Td>
            </Table.Tr>
          ))}
          <Table.Tr>
            <Table.Th scope="row" colSpan={3} ta="right">
              Total
            </Table.Th>
            <Table.Td ta="right" fw={700}>
              {money(order.total)}
            </Table.Td>
          </Table.Tr>
        </Table.Tfoot>
      </Table>
    </Table.ScrollContainer>
  )
}
