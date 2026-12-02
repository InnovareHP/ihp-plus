'use client'

import { Alert, Button, SimpleGrid, Skeleton, Stack, Table, Text, Title } from '@mantine/core'
import { StatCard } from '@/components/stat-card'
import { useSalesOverview } from '../use-shop'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function SalesOverviewPanel() {
  const sales = useSalesOverview()

  if (sales.isPending) {
    return (
      <SimpleGrid cols={{ base: 1, xs: 3 }} aria-busy="true" aria-label="Loading sales">
        <Skeleton height={110} />
        <Skeleton height={110} />
        <Skeleton height={110} />
      </SimpleGrid>
    )
  }
  if (sales.isError) {
    return (
      <Alert color="red" role="alert" title="Could not load sales">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{sales.error.message}</Text>
          <Button size="xs" variant="light" onClick={() => sales.refetch()}>
            Try again
          </Button>
        </Stack>
      </Alert>
    )
  }

  const { days, orders, revenue, averageOrder, topProducts } = sales.data
  return (
    <Stack gap="lg">
      <SimpleGrid cols={{ base: 1, xs: 3 }}>
        <StatCard
          label="Orders"
          value={orders}
          hint={`Last ${days} days, US store, canceled orders left out.`}
        />
        <StatCard
          label="Revenue"
          value={usd.format(revenue)}
          hint="Including shipping and design fees."
        />
        <StatCard
          label="Average order"
          value={orders ? usd.format(averageOrder) : 'None yet'}
          hint="Revenue divided by orders."
        />
      </SimpleGrid>
      <Stack gap="xs">
        <Title order={3}>Top products</Title>
        {topProducts.length === 0 ? (
          <Text size="sm">
            No orders in the last {days} days yet. Products appear here once they sell.
          </Text>
        ) : (
          <Table.ScrollContainer minWidth={420}>
            <Table aria-label={`Top products, last ${days} days`} verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th scope="col">Product</Table.Th>
                  <Table.Th scope="col" ta="right">
                    Units
                  </Table.Th>
                  <Table.Th scope="col" ta="right">
                    Revenue
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {topProducts.map((row) => (
                  <Table.Tr key={row.title}>
                    <Table.Th scope="row" fw={500}>
                      {row.title}
                    </Table.Th>
                    <Table.Td ta="right">{row.units.toLocaleString('en-US')}</Table.Td>
                    <Table.Td ta="right">{usd.format(row.revenue)}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Stack>
    </Stack>
  )
}
