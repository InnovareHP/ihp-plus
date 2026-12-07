'use client'

import { Group, Stack, Text, UnstyledButton } from '@mantine/core'
import { IconCalendar, IconChevronRight } from '@tabler/icons-react'
import Link from 'next/link'
import { isNavItemActive, type NavSection } from '@/lib/navigation'
import { routes } from '@/lib/routes'
import { NavItemLink } from './nav-item-link'
import { NavPanel } from './nav-panel'
import type { NavRailUser } from './nav-rail'
import classes from './primary-nav.module.css'
import { UserAvatar } from './user-avatar'

export interface NavPhoneListProps {
  sections: readonly NavSection[]
  pathname: string
  user: NavRailUser
  onNavigate: () => void
}

// The phone drawer already fills the screen, so every area is listed at once: one tap per page.
export function NavPhoneList({ sections, pathname, user, onNavigate }: NavPhoneListProps) {
  return (
    <Stack gap="lg" className={classes.phone}>
      <Stack gap={4}>
        <UnstyledButton
          component={Link}
          href={routes.settings}
          className={classes.profileRow}
          onClick={onNavigate}
        >
          <Group gap="sm" wrap="nowrap">
            <UserAvatar name={user.name} photoUrl={user.photoUrl} size={36} />
            <Stack gap={0} miw={0} style={{ flex: 1 }}>
              <Text size="sm" fw={600} truncate>
                {user.name}
              </Text>
              <Text size="xs" c="dimmed">
                Profile and settings
              </Text>
            </Stack>
            <IconChevronRight size={16} aria-hidden />
          </Group>
        </UnstyledButton>
        <NavItemLink
          href={routes.attendanceCalendar}
          label="Calendar"
          description="Holidays, leave and your days by month"
          icon={IconCalendar}
          active={isNavItemActive(pathname, routes.attendanceCalendar)}
          onNavigate={onNavigate}
        />
      </Stack>
      {sections.map((section) => (
        <NavPanel key={section.id} section={section} pathname={pathname} onNavigate={onNavigate} />
      ))}
    </Stack>
  )
}
