'use client'

import { Stack, Tabs, Text, Title } from '@mantine/core'
import { useState } from 'react'
import { areaFor, type NavSection } from '@/lib/navigation'
import { NavPanel } from './nav-panel'
import { NavPhoneList } from './nav-phone-list'
import { NavRail, type NavRailUser } from './nav-rail'
import classes from './primary-nav.module.css'

export interface PrimaryNavProps {
  /** The phone drawer lists every area at once instead of showing the rail. */
  isPhone: boolean
  organizationName: string
  sections: readonly NavSection[]
  pathname: string
  user: NavRailUser
  /** A wide screen can fold the panel away and keep the rail. */
  panelShown: boolean
  onShowPanel: () => void
  onNavigate: () => void
}

// The rail's mark already says IHP+, so the organization only gets a line when it is someone else.
function namesAnotherOrganization(name: string) {
  return name.trim().toLowerCase() !== 'ihp+'
}

export function PrimaryNav({
  isPhone,
  organizationName,
  sections,
  pathname,
  user,
  panelShown,
  onShowPanel,
  onNavigate,
}: PrimaryNavProps) {
  // The panel follows the page; an area picked on the rail holds only until the page changes.
  const [picked, setPicked] = useState<{ pathname: string; area: string } | null>(null)
  const area = picked?.pathname === pathname ? picked.area : areaFor(pathname, sections)
  const areaTitle = sections.find((section) => section.id === area)?.railLabel

  if (isPhone) {
    return (
      <NavPhoneList sections={sections} pathname={pathname} user={user} onNavigate={onNavigate} />
    )
  }

  return (
    <Tabs
      value={area ?? null}
      onChange={(next) => {
        if (!next) return
        setPicked({ pathname, area: next })
        onShowPanel()
      }}
      orientation="vertical"
      // Unstyled: the rail is not a tab strip, so the layout below is all ours.
      unstyled
      keepMounted={false}
      classNames={{
        root: classes.root,
        list: classes.list,
        tab: classes.tab,
        tabSection: classes.tabSection,
        tabLabel: classes.tabLabel,
        panel: classes.panelBody,
      }}
    >
      <NavRail sections={sections} pathname={pathname} user={user} onNavigate={onNavigate} />
      <div className={classes.panel} data-collapsed={panelShown ? undefined : true}>
        <Stack gap={2} justify="center" className={classes.panelHeader}>
          <Title order={2} fz="lg" fw={700} lh={1.2}>
            {areaTitle}
          </Title>
          {namesAnotherOrganization(organizationName) ? (
            <Text size="xs" fw={600} c="dimmed" truncate>
              {organizationName}
            </Text>
          ) : null}
        </Stack>
        {sections.map((section) => (
          <Tabs.Panel key={section.id} value={section.id}>
            <NavPanel
              section={section}
              pathname={pathname}
              onNavigate={onNavigate}
              showHeading={false}
            />
          </Tabs.Panel>
        ))}
      </div>
    </Tabs>
  )
}
