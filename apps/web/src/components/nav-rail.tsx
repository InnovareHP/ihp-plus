'use client'

import { Tabs, UnstyledButton } from '@mantine/core'
import { IconCalendar } from '@tabler/icons-react'
import Link from 'next/link'
import { isNavItemActive, pageAreaFor, type NavSection } from '@/lib/navigation'
import { routes } from '@/lib/routes'
import { AppMark } from './app-mark'
import classes from './primary-nav.module.css'
import { UserAvatar } from './user-avatar'

export interface NavRailUser {
  name: string
  photoUrl?: string
}

export interface NavRailProps {
  sections: readonly NavSection[]
  pathname: string
  user: NavRailUser
  onNavigate: () => void
}

// Rendered inside PrimaryNav's Tabs: the areas are its tabs, the shortcuts below are plain links.
export function NavRail({ sections, pathname, user, onNavigate }: NavRailProps) {
  const onCalendar = isNavItemActive(pathname, routes.attendanceCalendar)
  // The pill follows the panel; this keeps the page's own area marked while another is browsed.
  const pageArea = onCalendar ? undefined : pageAreaFor(pathname, sections)

  return (
    <div className={classes.rail}>
      <div>
        <Link href={routes.dashboard} className={classes.brand} onClick={onNavigate}>
          {/* The bare mint mark, as Refidly's rail carries its own; the full logo tops the panel. */}
          <AppMark height={32} />
        </Link>
        <Tabs.List aria-label="Areas">
          {sections.map((section) => (
            <Tabs.Tab
              key={section.id}
              value={section.id}
              title={section.label}
              data-current={section.id === pageArea || undefined}
              aria-current={section.id === pageArea ? 'location' : undefined}
              leftSection={<section.icon size={20} stroke={1.6} aria-hidden />}
            >
              {section.railLabel}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </div>

      <nav aria-label="Shortcuts" className={classes.shortcuts}>
        <UnstyledButton
          component={Link}
          href={routes.attendanceCalendar}
          className={classes.tab}
          // Not data-active: the area tab already holds the pill, so a shortcut only tints its icon.
          data-current={onCalendar || undefined}
          aria-current={onCalendar ? 'page' : undefined}
          onClick={onNavigate}
        >
          <IconCalendar size={20} stroke={1.6} aria-hidden />
          <span className={classes.tabLabel}>Calendar</span>
        </UnstyledButton>
        <UnstyledButton
          component={Link}
          href={routes.settings}
          className={classes.profile}
          aria-label={`Profile and settings for ${user.name}`}
          title="Profile and settings"
          onClick={onNavigate}
        >
          <UserAvatar name={user.name} photoUrl={user.photoUrl} size={32} />
        </UnstyledButton>
      </nav>
    </div>
  )
}
