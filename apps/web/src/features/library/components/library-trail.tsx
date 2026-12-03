'use client'

import { Anchor, Box, Breadcrumbs, Text } from '@mantine/core'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import Link from 'next/link'
import touch from '@/components/touch-target.module.css'
import { libraryHref } from '../hooks/use-library-query'
import type { LibraryQuery } from '../schema'
import { libraryTrail } from '../utils/library-path'

export interface LibraryTrailProps {
  pathname: string
  query: LibraryQuery
}

/** Where in the library the user is, with every ancestor one click away. */
export function LibraryTrail({ pathname, query }: LibraryTrailProps) {
  const crumbs = libraryTrail(query.path)
  const current = crumbs.at(-1)
  const parent = crumbs.at(-2)

  return (
    // A deep path wraps onto several lines on a phone, so there it shows one step back and where you are.
    <>
      {parent ? (
        <Box hiddenFrom="sm" miw={0}>
          <Anchor
            component={Link}
            href={libraryHref(pathname, { ...query, path: parent.path })}
            size="sm"
            className={touch.target}
            style={{ justifyContent: 'flex-start', gap: 4 }}
          >
            <IconChevronLeft size={16} aria-hidden />
            Back to {parent.label}
          </Anchor>
          <Text fw={600} truncate aria-current="page">
            {current?.label}
          </Text>
        </Box>
      ) : null}
      <Breadcrumbs
        visibleFrom="sm"
        aria-label="Library folders"
        separator={<IconChevronRight size={14} aria-hidden />}
        separatorMargin="xs"
        fz="sm"
      >
        {crumbs.map((crumb, index) =>
          index === crumbs.length - 1 ? (
            <Text key={crumb.path} size="sm" fw={500} aria-current="page">
              {crumb.label}
            </Text>
          ) : (
            <Anchor
              key={crumb.path}
              component={Link}
              href={libraryHref(pathname, { ...query, path: crumb.path })}
              size="sm"
              c="dimmed"
            >
              {crumb.label}
            </Anchor>
          ),
        )}
      </Breadcrumbs>
    </>
  )
}
