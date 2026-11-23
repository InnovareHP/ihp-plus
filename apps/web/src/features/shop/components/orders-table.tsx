'use client'

import { Button, Stack, Text } from '@mantine/core'
import Link from 'next/link'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { EmptyState } from '@/components/empty-state'
import { TableToolbar, type FilterControl } from '@/components/table-toolbar'
import { pageInfoOf } from '@/lib/pagination'
import { shopOrderRoute } from '@/lib/routes'
import { searchParamsParser, useUrlQuery } from '@/lib/url-query'
import {
  formatMoney,
  fulfillmentStatusLook,
  ORDER_FILTER_LABELS,
  orderStatusLook,
  paymentStatusLook,
} from '../order-status'
import {
  DEFAULT_ORDER_QUERY,
  ORDER_FILTERS,
  ORDER_PAGE_SIZE,
  orderQuerySchema,
  type OrderQuery,
  type OrderRow,
} from '../schema'
import { useShopOrders } from '../use-shop'
import { OrderStatusBadge } from './order-status-badge'

const parseOrderQuery = searchParamsParser<OrderQuery>(orderQuerySchema)

const placed = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })
const relative = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' })

// Absolute date with a relative hint, per .claude/rules/frontend-patterns.md.
function placedAt(iso: string) {
  const days = Math.round((Date.parse(iso) - Date.now()) / 86_400_000)
  return `${placed.format(new Date(iso))} · ${relative.format(days, 'day')}`
}

const FILTERS: FilterControl[] = [
  {
    kind: 'select',
    key: 'status',
    label: 'Status',
    none: 'all',
    options: ORDER_FILTERS.map((value) => ({ value, label: ORDER_FILTER_LABELS[value] ?? value })),
  },
]

const columns: DataTableColumn<OrderRow>[] = [
  {
    key: 'order',
    header: 'Order',
    rowHeader: true,
    width: 120,
    render: (order) => (
      <Link href={shopOrderRoute(order.id)} aria-label={`Order ${order.displayId}`}>
        #{order.displayId}
      </Link>
    ),
  },
  {
    key: 'customer',
    header: 'Customer',
    stackOnPhone: true,
    render: (order) => (
      <Stack gap={0}>
        <Text size="sm">{order.customer}</Text>
        {order.email && order.email !== order.customer ? (
          <Text size="xs" c="dimmed">
            {order.email}
          </Text>
        ) : null}
      </Stack>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    width: 140,
    render: (order) => <OrderStatusBadge look={orderStatusLook(order.status)} kind="Order" />,
  },
  {
    key: 'payment',
    header: 'Payment',
    width: 170,
    render: (order) => (
      <OrderStatusBadge look={paymentStatusLook(order.paymentStatus)} kind="Payment" />
    ),
  },
  {
    key: 'fulfillment',
    header: 'Fulfillment',
    width: 150,
    render: (order) => (
      <OrderStatusBadge look={fulfillmentStatusLook(order.fulfillmentStatus)} kind="Fulfillment" />
    ),
  },
  {
    key: 'total',
    header: 'Total',
    width: 140,
    align: 'right',
    render: (order) => (
      <Stack gap={0} align="flex-end">
        <Text size="sm" fw={500}>
          {formatMoney(order.total, order.currency)}
        </Text>
        <Text size="xs" c="dimmed">
          {order.itemCount.toLocaleString('en-US')} {order.itemCount === 1 ? 'unit' : 'units'}
        </Text>
      </Stack>
    ),
  },
  {
    key: 'placed',
    header: 'Placed',
    width: 230,
    hideOnPhone: true,
    render: (order) => <Text size="sm">{placedAt(order.placedAt)}</Text>,
  },
]

export function OrdersTable() {
  const { query, setQuery, clearFilters } = useUrlQuery(parseOrderQuery, DEFAULT_ORDER_QUERY)
  const orders = useShopOrders(query)
  const filtered = query.search !== '' || query.status !== 'all'

  return (
    <Stack gap="md">
      <TableToolbar
        label="orders"
        query={query}
        setQuery={setQuery}
        clearFilters={clearFilters}
        filters={FILTERS}
      />
      <Text size="sm" c="dimmed">
        Search by order number (like 1042) or the customer’s email.
      </Text>
      <DataTable
        label="Orders"
        columns={columns}
        rows={orders.data?.rows}
        rowKey={(order) => order.id}
        isPending={orders.isPending}
        isError={orders.isError}
        error={orders.error}
        onRetry={() => orders.refetch()}
        // Only a page or filter change keeps a stale page on screen; the minute refresh stays silent.
        isFetching={orders.isPlaceholderData}
        isFiltered={filtered}
        minWidth={980}
        empty={
          <EmptyState
            title="No orders yet"
            description="Orders placed in the online shop appear here as soon as the customer pays."
          />
        }
        noResults={
          <EmptyState
            title="No orders match"
            description="Check the order number or email, or clear the filters to see every order."
            action={
              <Button variant="default" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        }
        pageInfo={
          orders.data
            ? pageInfoOf({ page: query.page, pageSize: ORDER_PAGE_SIZE, total: orders.data.total })
            : undefined
        }
        onPageChange={(page) => setQuery({ page })}
      />
    </Stack>
  )
}
