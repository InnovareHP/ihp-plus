import { Divider, Group, Stack, Text, Title } from '@mantine/core'
import type { ReactNode } from 'react'
import type { Crumb } from '@/lib/navigation'
import { PageBackLink, type PageBackLinkProps } from './page-back-link'
import { PageBreadcrumbs } from './page-breadcrumbs'

export interface PageHeaderProps {
  title: string
  description?: ReactNode
  breadcrumbs?: readonly Crumb[]
  /** A back link shown on every screen, for a detail page reached from a list. */
  back?: PageBackLinkProps
  /** The one primary action for the page, plus at most one secondary beside it. */
  actions?: ReactNode
  /** Keeps the description on a phone, for a fact or warning the page can't be read without. */
  descriptionOnPhone?: boolean
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  back,
  actions,
  descriptionOnPhone = false,
}: PageHeaderProps) {
  return (
    <Stack gap="sm">
      {back ? <PageBackLink {...back} /> : null}
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <PageBreadcrumbs items={breadcrumbs} phoneBack={!back} />
      ) : null}
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="md">
        <Stack gap={4} miw={0}>
          {/* 24px on every screen: the phone type scale's page-title step. */}
          <Title order={1} size="h2">
            {title}
          </Title>
          {/* A phone keeps the title only unless the line carries something the page doesn't show. */}
          {description ? (
            <Text c="dimmed" maw="60ch" visibleFrom={descriptionOnPhone ? undefined : 'sm'}>
              {description}
            </Text>
          ) : null}
        </Stack>
        {actions ? (
          <Group gap="sm" w={{ base: '100%', sm: 'auto' }}>
            {actions}
          </Group>
        ) : null}
      </Group>
      <Divider />
    </Stack>
  )
}
