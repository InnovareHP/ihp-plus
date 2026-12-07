'use client'

import { Tabs } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { useState } from 'react'
import { areaFor, type NavSection } from '@/lib/navigation'
import { NavPanel } from './nav-panel'
import { NavPhoneList } from './nav-phone-list'
import { NavRail, type NavRailUser } from './nav-rail'
import classes from './primary-nav.module.css'

export interface PrimaryNavProps {
  sections: readonly NavSection[]
  pathname: string
  user: NavRailUser
  /** A wide screen can fold the panel away and keep the rail. */
  panelShown: boolean
  onShowPanel: () => void
  onNavigate: () => void
}

export function PrimaryNav({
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
  // Just under Mantine's sm breakpoint, so the list takes over exactly where the drawer does.
  const isPhone = useMediaQuery('(max-width: 47.99em)')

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
        panel: classes.panel,
      }}
    >
      <NavRail sections={sections} pathname={pathname} user={user} onNavigate={onNavigate} />
      {sections.map((section) => (
        <Tabs.Panel
          key={section.id}
          value={section.id}
          data-collapsed={panelShown ? undefined : true}
        >
          <NavPanel section={section} pathname={pathname} onNavigate={onNavigate} />
        </Tabs.Panel>
      ))}
    </Tabs>
  )
}
