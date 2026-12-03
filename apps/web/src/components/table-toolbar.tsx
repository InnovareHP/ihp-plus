'use client'

import { Badge, Box, Button, Drawer, Group, Stack, Text } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconFilter, IconX } from '@tabler/icons-react'
import type { ReactNode } from 'react'
import { chipsOf, stringOf } from '@/lib/table-filters'
import { FilterField } from './filter-field'
import { SearchField } from './search-field'
import classes from './table-toolbar.module.css'
import touch from './touch-target.module.css'

export interface FilterOption {
  value: string
  label: string
  /** What the applied chip reads when the option's label carries a count the chip should not. */
  chipLabel?: string
}

/**
 * One advanced filter. Declarative rather than a slot, so every list gets the same drawer,
 * the same chips and the same clearing behaviour without writing any of it again.
 */
export type FilterControl =
  | { kind: 'multi'; key: string; label: string; options: readonly FilterOption[]; help?: string }
  | {
      kind: 'select'
      key: string
      label: string
      options: readonly FilterOption[]
      help?: string
      /** The value that means "no filter" when the schema's default is not empty, e.g. "all". */
      none?: string
    }
  | { kind: 'toggle'; key: string; label: string; help?: string }
  | { kind: 'dateRange'; fromKey: string; toKey: string; label: string; help?: string }

export interface TableToolbarProps<TQuery extends Record<string, unknown>> {
  /** What the rows are, e.g. "departments" — it names the search box and the drawer. */
  label: string
  query: TQuery
  setQuery: (patch: Partial<TQuery>) => void
  clearFilters: () => void
  /** The query key the search box writes to. */
  searchKey?: string
  filters?: readonly FilterControl[]
  /** Secondary controls beside Filters, e.g. a view switch or a "More" menu. */
  action?: ReactNode
  /** The page's one main button; on a phone it gets a full-width row. */
  primaryAction?: ReactNode
}

export function TableToolbar<TQuery extends Record<string, unknown>>({
  label,
  query,
  setQuery,
  clearFilters,
  searchKey = 'search',
  filters = [],
  action,
  primaryAction,
}: TableToolbarProps<TQuery>) {
  const [opened, drawer] = useDisclosure(false)
  const chips = chipsOf(filters, query, setQuery)

  return (
    <Stack gap="sm">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
        {/* On a phone the search and Filters share one row, as a native app pairs them. */}
        <Group gap="sm" wrap="nowrap" align="flex-end" className={classes.searchRow}>
          <SearchField
            label={label}
            initial={stringOf(query[searchKey])}
            onSearch={(value) => setQuery({ [searchKey]: value } as Partial<TQuery>)}
          />
          {filters.length > 0 ? (
            <Button
              variant="default"
              flex="none"
              className={classes.filters}
              leftSection={<IconFilter size={16} aria-hidden />}
              // The count is in the name rather than a decorative dot, so it is announced
              // instead of only seen.
              aria-label={chips.length > 0 ? `Filters, ${chips.length} applied` : 'Filters'}
              aria-haspopup="dialog"
              aria-expanded={opened}
              rightSection={
                chips.length > 0 ? (
                  <Badge size="sm" circle variant="filled" aria-hidden>
                    {chips.length}
                  </Badge>
                ) : undefined
              }
              onClick={drawer.open}
            >
              <span className={classes.filtersLabel}>Filters</span>
            </Button>
          ) : null}
        </Group>

        {action || primaryAction ? (
          <Group gap="sm" wrap="wrap" className={classes.end}>
            {action}
            {primaryAction ? <Box className={classes.primary}>{primaryAction}</Box> : null}
          </Group>
        ) : null}
      </Group>

      {chips.length > 0 ? (
        <Box className={classes.chips}>
          <Text size="sm" c="dimmed" flex="none">
            Filtered by
          </Text>
          {/* The whole chip removes its filter, because an 18 px cross was too small to tap. */}
          {chips.map((chip) => (
            <Button
              key={chip.id}
              variant="default"
              flex="none"
              size="compact-sm"
              radius="xl"
              className={touch.target}
              rightSection={<IconX size={14} aria-hidden />}
              aria-label={`Remove the ${chip.label} filter`}
              onClick={chip.clear}
            >
              {chip.label}
            </Button>
          ))}
          {/* One chip already clears itself, so a second way to do the same is clutter. */}
          {chips.length > 1 ? (
            <Button
              variant="subtle"
              size="compact-sm"
              flex="none"
              className={touch.target}
              onClick={clearFilters}
            >
              Clear all
            </Button>
          ) : null}
        </Box>
      ) : null}

      <Drawer
        opened={opened}
        onClose={drawer.close}
        position="right"
        size="md"
        title={`Filter ${label}`}
      >
        <Stack gap="lg">
          <Stack gap="md">
            {filters.map((filter) => (
              <FilterField
                key={filter.kind === 'dateRange' ? filter.fromKey : filter.key}
                filter={filter}
                query={query}
                setQuery={setQuery}
              />
            ))}
          </Stack>

          <Group justify="space-between">
            <Button
              variant="subtle"
              color="gray"
              onClick={clearFilters}
              disabled={chips.length === 0}
            >
              Clear all
            </Button>
            <Button onClick={drawer.close}>Show results</Button>
          </Group>
        </Stack>
      </Drawer>
    </Stack>
  )
}
