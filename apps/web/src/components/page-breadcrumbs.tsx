'use client'

import { Anchor, Breadcrumbs, Text } from '@mantine/core'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import Link from 'next/link'
import type { Crumb } from '@/lib/navigation'
import classes from './page-breadcrumbs.module.css'

// A client leaf: Mantine's component={Link} cannot cross the RSC boundary.
export function PageBreadcrumbs({
  items,
  phoneBack = true,
}: {
  items: readonly Crumb[]
  /** Off when the page shows its own back link on every screen. */
  phoneBack?: boolean
}) {
  const parent = items.filter((crumb) => crumb.href).at(-1)

  return (
    <>
      {/* A phone gets one back link; the full trail wrapped and repeated the title under it. */}
      {phoneBack && parent?.href ? (
        <Anchor
          component={Link}
          href={parent.href}
          size="sm"
          c="dimmed"
          hiddenFrom="sm"
          className={classes.back}
        >
          <IconChevronLeft size={16} aria-hidden />
          {parent.label}
        </Anchor>
      ) : null}
      <Breadcrumbs
        visibleFrom={parent ? 'sm' : undefined}
        aria-label="Breadcrumb"
        separator={<IconChevronRight size={14} aria-hidden />}
        separatorMargin="xs"
        fz="sm"
      >
        {items.map((crumb) =>
          crumb.href ? (
            <Anchor key={crumb.label} component={Link} href={crumb.href} size="sm" c="dimmed">
              {crumb.label}
            </Anchor>
          ) : (
            <Text key={crumb.label} size="sm" c="dimmed" aria-current="page">
              {crumb.label}
            </Text>
          ),
        )}
      </Breadcrumbs>
    </>
  )
}
