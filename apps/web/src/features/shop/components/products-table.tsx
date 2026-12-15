'use client'

import { Badge, Button, Group, SegmentedControl, Stack, Text } from '@mantine/core'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { EmptyState } from '@/components/empty-state'
import { LinkButton } from '@/components/link-button'
import { describeMoment } from '@/lib/relative-time'
import { NEW_SHOP_PRODUCT_ROUTE, shopProductRoute } from '@/lib/routes'
import type { ProductRow } from '../schema'
import { DeleteProduct } from './delete-product'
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
  {
    key: 'actions',
    header: 'Actions',
    width: 90,
    align: 'right',
    render: (product) => <DeleteProduct id={product.id} title={product.title} compact />,
  },
]

export function ProductsTable() {
  const products = useShopProducts()
  const router = useRouter()
  const pathname = usePathname()
  const status = useSearchParams().get('status')
  const selected = status === 'draft' || status === 'published' ? status : 'all'
  const rows =
    selected === 'all' ? products.data : products.data?.filter((p) => p.status === selected)
  const drafts = products.data?.filter((p) => p.status === 'draft').length

  return (
    <Stack>
      <Group justify="space-between">
        <SegmentedControl
          aria-label="Product status"
          value={selected}
          onChange={(value) =>
            router.replace(value === 'all' ? pathname : pathname + '?status=' + value, {
              scroll: false,
            })
          }
          data={[
            { value: 'all', label: 'All products' },
            { value: 'draft', label: drafts == null ? 'Drafts' : 'Drafts (' + drafts + ')' },
            { value: 'published', label: 'Published' },
          ]}
        />
        <Button variant="subtle" loading={products.isFetching} onClick={() => products.refetch()}>
          Refresh
        </Button>
      </Group>
      <DataTable
        label="Products"
        columns={columns}
        rows={rows}
        rowKey={(product) => product.id}
        isPending={products.isPending}
        isError={products.isError}
        isFetching={products.isFetching}
        error={products.error}
        onRetry={() => products.refetch()}
        empty={
          selected !== 'all' ? (
            <EmptyState
              title={selected === 'draft' ? 'No draft products' : 'No published products'}
              description="Select All products to see the full catalogue."
            />
          ) : (
            <EmptyState
              title="No products yet"
              description="Add your first print product to start taking orders in the online shop."
              action={<LinkButton href={NEW_SHOP_PRODUCT_ROUTE}>Add product</LinkButton>}
            />
          )
        }
      />
    </Stack>
  )
}
