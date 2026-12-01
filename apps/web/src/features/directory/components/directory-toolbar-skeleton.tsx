import { Group, Skeleton } from '@mantine/core'

// The search box and filter button's footprint, so the grid below does not jump when they render.
export function DirectoryToolbarSkeleton() {
  return (
    <Group gap="sm" wrap="nowrap" aria-hidden>
      <Skeleton h={{ base: 44, sm: 36 }} flex={{ base: 1, sm: 'none' }} w={{ sm: 280 }} />
      <Skeleton h={{ base: 44, sm: 36 }} w={{ base: 64, sm: 96 }} />
    </Group>
  )
}
