'use client'

import { Avatar, Tabs, UnstyledButton } from '@mantine/core'
import { IconCalendar } from '@tabler/icons-react'
import Link from 'next/link'
import { initialsOf } from '@/features/directory/schema'
import { isNavItemActive, type NavSection } from '@/lib/navigation'
import { routes } from '@/lib/routes'
import classes from './primary-nav.module.css'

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

  return (
    <div className={classes.rail}>
      <Tabs.List aria-label="Areas">
        {sections.map((section) => (
          <Tabs.Tab
            key={section.id}
            value={section.id}
            title={section.label}
            leftSection={<section.icon size={20} stroke={1.6} aria-hidden />}
          >
            {section.railLabel}
          </Tabs.Tab>
        ))}
      </Tabs.List>

      <nav aria-label="Shortcuts" className={classes.shortcuts}>
        <UnstyledButton
          component={Link}
          href={routes.attendanceCalendar}
          className={classes.tab}
          data-active={onCalendar || undefined}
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
          <Avatar
            src={user.photoUrl}
            alt=""
            color="brand"
            radius="xl"
            size={32}
            className={classes.avatar}
          >
            {initialsOf(user.name)}
          </Avatar>
        </UnstyledButton>
      </nav>
    </div>
  )
}
