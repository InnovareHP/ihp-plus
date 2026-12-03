'use client'

import { Alert, Button, SimpleGrid, Stack, Text } from '@mantine/core'
import { DataTableFooter } from '@/components/data-table-footer'
import { TableToolbar, type FilterControl } from '@/components/table-toolbar'
import { EmptyState } from '@/components/empty-state'
import { useDirectory, useDirectoryDepartments } from '../hooks/use-directory'
import { useDirectoryQuery } from '../hooks/use-directory-query'
import { DIRECTORY_COLS } from '../grid'
import { isFilteredDirectoryQuery, UNASSIGNED } from '../schema'
import { DirectorySkeleton } from './directory-skeleton'
import { PersonCard } from './person-card'

export function DirectoryGrid() {
  const { query, setQuery, clearFilters } = useDirectoryQuery()
  const people = useDirectory(query)
  const departments = useDirectoryDepartments()

  const filters: readonly FilterControl[] = [
    {
      kind: 'multi',
      key: 'teamIds',
      label: 'Department',
      options: [
        ...(departments.data?.departments ?? []).map((department) => ({
          value: department.teamId,
          label: `${department.name} (${department.memberCount})`,
          chipLabel: department.name,
        })),
        ...(departments.data && departments.data.unassignedCount > 0
          ? [
              {
                value: UNASSIGNED,
                label: `No department (${departments.data.unassignedCount})`,
                chipLabel: 'No department',
              },
            ]
          : []),
      ],
    },
  ]

  return (
    <Stack gap="md">
      <TableToolbar
        label="the directory"
        query={query}
        setQuery={setQuery}
        clearFilters={clearFilters}
        filters={filters}
      />

      {people.isPending ? <DirectorySkeleton /> : null}

      {people.isError ? (
        <Stack gap="md">
          <Alert role="alert" color="red" variant="light">
            <Text size="sm">
              Could not load the directory — check your connection and try again.
            </Text>
          </Alert>
          <Button onClick={() => people.refetch()} w="fit-content" mih={{ base: 44, sm: 0 }}>
            Try again
          </Button>
        </Stack>
      ) : null}

      {people.data && people.data.rows.length === 0 ? (
        isFilteredDirectoryQuery(query) ? (
          <EmptyState
            title="Nobody matches these filters"
            description="Widen the search or clear the filters to see everyone again."
            action={
              <Button variant="default" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="Nobody has finished onboarding yet"
            description="People appear here once they complete their profile, so the directory shows a real person rather than a blank card."
          />
        )
      ) : null}

      {people.data && people.data.rows.length > 0 ? (
        <Stack gap="md">
          <SimpleGrid
            cols={DIRECTORY_COLS}
            spacing="md"
            // A background refetch dims the grid rather than replacing it with a skeleton.
            opacity={people.isPlaceholderData ? 0.6 : undefined}
            aria-busy={people.isPlaceholderData || undefined}
          >
            {people.data.rows.map((person) => (
              <PersonCard key={person.userId} person={person} />
            ))}
          </SimpleGrid>

          <DataTableFooter
            label="People"
            pageInfo={people.data.pageInfo}
            onPageChange={(page) => setQuery({ page })}
            onPageSizeChange={(pageSize) => setQuery({ pageSize, page: 1 })}
          />
        </Stack>
      ) : null}
    </Stack>
  )
}
