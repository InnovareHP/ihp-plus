'use client'

import { Stack, Text } from '@mantine/core'
import { BulletinUnreadBadge } from '@/features/bulletin/components/bulletin-unread-badge'
import { isNavItemActive, type NavSection } from '@/lib/navigation'
import { NavGroup } from './nav-group'
import { NavItemLink } from './nav-item-link'

export interface NavPanelProps {
  section: NavSection
  pathname: string
  onNavigate: () => void
  /** The wide panel names its area in its own header, so it drops this one. */
  showHeading?: boolean
}

export function NavPanel({ section, pathname, onNavigate, showHeading = true }: NavPanelProps) {
  return (
    <Stack gap={4} component="nav" aria-label={section.label}>
      {showHeading ? (
        <Text size="xs" fw={700} c="dimmed" tt="uppercase" px="xs" pb={4} lts="0.04em">
          {section.label}
        </Text>
      ) : null}
      {section.items.map((item) =>
        item.children ? (
          <NavGroup key={item.label} item={item} pathname={pathname} onNavigate={onNavigate} />
        ) : (
          <NavItemLink
            key={item.href}
            href={item.href}
            label={item.label}
            description={item.description}
            icon={item.icon}
            badge={item.badge === 'bulletinUnread' ? <BulletinUnreadBadge /> : undefined}
            active={isNavItemActive(pathname, item.href)}
            onNavigate={onNavigate}
          />
        ),
      )}
    </Stack>
  )
}
