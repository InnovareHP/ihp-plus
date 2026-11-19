'use client'

import { Badge, Text } from '@mantine/core'
import Link from 'next/link'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { EmptyState } from '@/components/empty-state'
import { LinkButton } from '@/components/link-button'
import { describeMoment } from '@/lib/relative-time'
import { NEW_SHOP_PRODUCT_ROUTE, shopProductRoute } from '@/lib/routes'
import type { ProductRow } from '../schema'
import { useShopProducts } from '../use-shop'

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 4,
})

const columns: DataTableColumn<ProductRow>[] = [
  {
    key: 'title',
    header: 'Product',
    rowHeader: true,
    render: (product) => <Link href={shopProductRoute(product.id)}>{product.title}</Link>,
  },
  {
    key: 'status',
    header: 'Status',
    width: 130,
    render: (product) =>
      product.status === 'published' ? (
        <Badge color="green" variant="light">
          Published
        </Badge>
      ) : (
        <Badge color="gray" variant="light">
          Draft
        </Badge>
      ),
  },
  {
    key: 'category',
    header: 'Category',
    width: 180,
    hideOnPhone: true,
    render: (product) => <Text size="sm">{product.category ?? 'None'}</Text>,
  },
  {
    key: 'price',
    header: 'From',
    width: 150,
    render: (product) => (
      <Text size="sm">
        {product.fromPrice === null ? 'Not priced here' : `${usd.format(product.fromPrice)} each`}
      </Text>
    ),
  },
  {
    key: 'variants',
    header: 'Variants',
    width: 110,
    align: 'right',
    hideOnPhone: true,
    render: (product) => <Text size="sm">{product.variantCount}</Text>,
  },
  {
    key: 'updated',
    header: 'Last changed',
    width: 200,
    hideOnPhone: true,
    render: (product) => <Text size="sm">{describeMoment(product.updatedAt)}</Text>,
  },
]

export function ProductsTable() {
  const products = useShopProducts()

  return (
    <DataTable
      label="Products"
      columns={columns}
      rows={products.data}
      rowKey={(product) => product.id}
      isPending={products.isPending}
      isError={products.isError}
      isFetching={products.isFetching}
      error={products.error}
      onRetry={() => products.refetch()}
      empty={
        <EmptyState
          title="No products yet"
          description="Add your first print product to start taking orders in the online shop."
          action={<LinkButton href={NEW_SHOP_PRODUCT_ROUTE}>Add product</LinkButton>}
        />
      }
    />
  )
}
