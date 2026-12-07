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
}

export function NavPanel({ section, pathname, onNavigate }: NavPanelProps) {
  return (
    <Stack gap={4} component="nav" aria-label={section.label}>
      <Text size="xs" fw={700} c="dimmed" tt="uppercase" px="xs" pb={4} lts="0.04em">
        {section.label}
      </Text>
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
