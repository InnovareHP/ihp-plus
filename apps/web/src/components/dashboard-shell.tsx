'use client'

import { ActionIcon, AppShell, Box, Burger, Group, Menu, Stack, Text } from '@mantine/core'
import { useDisclosure, useHotkeys, useMediaQuery } from '@mantine/hooks'
import { IconLogout, IconSettings } from '@tabler/icons-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { useStopImpersonating } from '@/features/auth/hooks/use-impersonation'
import { useSignOut } from '@/features/auth/hooks/use-sign-out'
import { SearchLauncher } from '@/features/search/components/search-launcher'
import { recentKey } from '@/features/search/utils/recent-searches'
import { MentionsMenu } from '@/features/tasks/components/mentions-menu'
import { visibleSections } from '@/lib/navigation'
import { routes } from '@/lib/routes'
import { ActivityButton } from './activity-button'
import { AppLogo } from './app-logo'
import { ColorSchemeMenuItem } from './color-scheme-menu-item'
import classes from './dashboard-shell.module.css'
import touch from './touch-target.module.css'
import { ImpersonationBanner } from './impersonation-banner'
import { PrimaryNav } from './primary-nav'
import { UserAvatar } from './user-avatar'

export interface DashboardShellProps {
  user: { id: string; name: string; email: string; jobTitle?: string | null; photoUrl?: string }
  organization: { id: string; name: string; role?: string }
  canManageOrganization?: boolean
  canApproveRequests?: boolean
  canManageHiring?: boolean
  canViewWebsites?: boolean
  /** True while a portal admin is signed in as this user. */
  impersonating?: boolean
  children: ReactNode
}

function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

export function DashboardShell({
  user,
  organization,
  canManageOrganization = false,
  canApproveRequests = false,
  canManageHiring = false,
  canViewWebsites = false,
  impersonating = false,
  children,
}: DashboardShellProps) {
  const [navOpened, { toggle: toggleNav, close: closeNav }] = useDisclosure(false)
  // Wide screens fold the panel away and keep the rail, so areas stay one click off.
  const [sidebarShown, { toggle: toggleSidebar, open: showSidebar }] = useDisclosure(true)
  // Just under Mantine's sm breakpoint, so the phone layout takes over exactly where the drawer does.
  const isPhone = useMediaQuery('(max-width: 47.99em)')
  const pathname = usePathname()
  const signOut = useSignOut()
  const stopImpersonating = useStopImpersonating()
  const sections = visibleSections({
    canManageOrganization,
    canApproveRequests,
    canManageHiring,
    canViewWebsites,
  })

  useHotkeys([['Escape', closeNav]])

  return (
    <AppShell
      padding={0}
      // Beside the page the sidebar runs full height with the header over the content only;
      // a phone keeps the header on top so the drawer's close button stays reachable.
      layout={isPhone ? 'default' : 'alt'}
      header={{ height: 60 }}
      navbar={{
        // Rail plus panel; at 768 px a 300 px sidebar took 40% of the screen.
        width: sidebarShown ? { sm: 260, lg: 300 } : { sm: 64, lg: 72 },
        breakpoint: 'sm',
        collapsed: { mobile: !navOpened },
      }}
    >
      <AppShell.Header className={classes.header}>
        <Group h="100%" px={{ base: 'sm', sm: 'md' }} justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap" miw={0}>
            <Burger
              opened={navOpened}
              onClick={toggleNav}
              hiddenFrom="sm"
              size="sm"
              aria-label={navOpened ? 'Close navigation' : 'Open navigation'}
              aria-expanded={navOpened}
              aria-controls="primary-navigation"
            />
            <Burger
              opened={sidebarShown}
              onClick={toggleSidebar}
              visibleFrom="sm"
              size="sm"
              aria-label={sidebarShown ? 'Hide navigation' : 'Show navigation'}
              aria-expanded={sidebarShown}
              aria-controls="primary-navigation"
            />
            {/* Wider screens carry the logo on the rail and the organization atop the panel. */}
            {isPhone ? <AppLogo height={28} /> : null}
          </Group>

          <Group gap="xs" wrap="nowrap">
            {/* The time comes first in the DOM, as a phone shows it; from laptop width CSS puts search first. */}
            <ActivityButton />
            {/* Admins only while search is piloted with them before everyone gets it. */}
            {canManageOrganization ? (
              <Box className={classes.search}>
                <SearchLauncher
                  sections={sections}
                  storageKey={recentKey(organization.id, user.id)}
                  persistRecent={!impersonating}
                />
              </Box>
            ) : null}
            <MentionsMenu />
            {/* The photo alone opens the menu; the name lives inside it, so the header stays slim. */}
            <Menu position="bottom-end" withinPortal shadow="md" width={240}>
              <Menu.Target>
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  radius="xl"
                  size="lg"
                  className={touch.target}
                  aria-label={`Account menu for ${user.name}`}
                >
                  <UserAvatar name={user.name} photoUrl={user.photoUrl} size={26} />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Stack gap={0} px="sm" py="xs">
                  <Text size="sm" fw={600} truncate>
                    {user.name}
                  </Text>
                  <Text size="xs" c="dimmed" truncate>
                    {user.email}
                  </Text>
                  {organization.role || user.jobTitle ? (
                    <Text size="xs" c="dimmed" truncate>
                      {[organization.role && capitalize(organization.role), user.jobTitle]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  ) : null}
                </Stack>
                <Menu.Divider />
                <Menu.Item
                  component={Link}
                  href={routes.settings}
                  leftSection={<IconSettings size={16} aria-hidden />}
                >
                  Settings
                </Menu.Item>
                <ColorSchemeMenuItem />
                <Menu.Divider />
                <Menu.Item
                  color="red"
                  disabled={signOut.isPending}
                  leftSection={<IconLogout size={16} aria-hidden />}
                  onClick={() => signOut.mutate()}
                >
                  {signOut.isPending ? 'Signing out…' : 'Sign out'}
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar id="primary-navigation" aria-label="Primary">
        <PrimaryNav
          isPhone={isPhone}
          organizationName={organization.name}
          sections={sections}
          pathname={pathname}
          user={user}
          panelShown={sidebarShown}
          onShowPanel={showSidebar}
          onNavigate={closeNav}
        />
      </AppShell.Navbar>

      <AppShell.Main id="main">
        {impersonating ? (
          <ImpersonationBanner
            name={user.name}
            isPending={stopImpersonating.isPending}
            onReturn={() => stopImpersonating.mutate()}
          />
        ) : null}
        {children}
      </AppShell.Main>
    </AppShell>
  )
}
