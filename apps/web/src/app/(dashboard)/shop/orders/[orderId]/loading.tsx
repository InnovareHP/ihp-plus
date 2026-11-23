import { SimpleGrid, Skeleton, Stack } from '@mantine/core'
import { PageShell } from '@/components/page-shell'

export default function ShopOrderLoading() {
  return (
    <PageShell>
      <Stack gap="lg" aria-busy="true">
        <Skeleton height={14} width="10rem" />
        <Skeleton height={32} width="14rem" />
        <Skeleton height={22} width="20rem" />
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
          {[0, 1, 2].map((card) => (
            <Skeleton key={card} height={140} radius="md" />
          ))}
        </SimpleGrid>
        <Skeleton height={260} radius="md" />
      </Stack>
    </PageShell>
  )
}
