import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, within } from '@/test/render'
import { visibleSections, type NavAccess } from '@/lib/navigation'
import { routes } from '@/lib/routes'
import { PrimaryNav } from './primary-nav'

const MEMBER: NavAccess = {
  canManageOrganization: false,
  canApproveRequests: false,
  canManageHiring: false,
  canViewWebsites: false,
}
const ADMIN: NavAccess = {
  canManageOrganization: true,
  canApproveRequests: true,
  canManageHiring: true,
  canViewWebsites: true,
}

function renderNav(
  options: {
    access?: NavAccess
    pathname?: string
    panelShown?: boolean
    isPhone?: boolean
    organizationName?: string
  } = {},
) {
  const onShowPanel = vi.fn()
  const result = render(
    <PrimaryNav
      isPhone={options.isPhone ?? false}
      organizationName={options.organizationName ?? 'IHP+ Global'}
      sections={visibleSections(options.access ?? ADMIN)}
      pathname={options.pathname ?? routes.dashboard}
      user={{ name: 'Dana Reyes' }}
      panelShown={options.panelShown ?? true}
      onShowPanel={onShowPanel}
      onNavigate={vi.fn()}
    />,
  )
  return { ...result, onShowPanel }
}

function railAreas() {
  return within(screen.getByRole('tablist', { name: 'Areas' }))
    .getAllByRole('tab')
    .map((tab) => tab.textContent)
}

describe('PrimaryNav rail', () => {
  it('shows a member only the areas they have pages in', () => {
    renderNav({ access: MEMBER })

    expect(railAreas()).toEqual(['Home', 'Work'])
  })

  it('gives HR the Manage area, holding hiring alone', async () => {
    const user = userEvent.setup()
    renderNav({ access: { ...MEMBER, canManageHiring: true } })

    expect(railAreas()).toEqual(['Home', 'Work', 'Manage'])
    await user.click(screen.getByRole('tab', { name: 'Manage' }))
    expect(screen.getByRole('button', { name: /^Hiring/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Organization' })).not.toBeInTheDocument()
  })

  it('shows an admin every area', () => {
    renderNav()

    expect(railAreas()).toEqual(['Home', 'Work', 'IT', 'Manage'])
  })

  it('opens on the area holding the current page', () => {
    renderNav({ pathname: routes.securityDigest })

    expect(screen.getByRole('tab', { name: 'IT' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('link', { name: 'Security emails' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('switches the panel to a picked area without leaving the page', async () => {
    const user = userEvent.setup()
    const { onShowPanel } = renderNav()

    await user.click(screen.getByRole('tab', { name: 'Work' }))

    expect(screen.getByRole('link', { name: 'Tasks' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument()
    expect(onShowPanel).toHaveBeenCalled()
  })

  it('keeps the area of the open page marked while another area is browsed', async () => {
    const user = userEvent.setup()
    renderNav({ pathname: routes.tasks })

    await user.click(screen.getByRole('tab', { name: 'Home' }))

    expect(screen.getByRole('tab', { name: 'Home' })).not.toHaveAttribute('data-current')
    expect(screen.getByRole('tab', { name: 'Work' })).toHaveAttribute('aria-current', 'location')
  })

  it('marks no area for a page outside the sidebar', () => {
    renderNav({ pathname: routes.settings })

    expect(
      screen.getAllByRole('tab').filter((tab) => tab.hasAttribute('data-current')),
    ).toHaveLength(0)
  })

  it('moves between areas with the arrow keys', async () => {
    const user = userEvent.setup()
    renderNav()

    screen.getByRole('tab', { name: 'Home' }).focus()
    await user.keyboard('{ArrowDown}')

    expect(screen.getByRole('tab', { name: 'Work' })).toHaveAttribute('aria-selected', 'true')
  })

  it('keeps the calendar and the profile one tap away for everyone', () => {
    renderNav({ access: MEMBER, pathname: routes.attendanceCalendar })

    const shortcuts = within(screen.getByRole('navigation', { name: 'Shortcuts' }))
    expect(shortcuts.getByRole('link', { name: 'Calendar' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(
      shortcuts.getByRole('link', { name: 'Profile and settings for Dana Reyes' }),
    ).toHaveAttribute('href', routes.settings)
  })

  it('marks the panel folded so a wide screen shows the rail alone', () => {
    renderNav({ panelShown: false })

    expect(screen.getByRole('tabpanel').closest('[data-collapsed]')).not.toBeNull()
  })

  it('puts the logo on the rail and the organization atop the panel', () => {
    renderNav()

    expect(screen.getByRole('link', { name: 'IHP+' })).toHaveAttribute('href', routes.dashboard)
    expect(screen.getByText('IHP+ Global')).toBeInTheDocument()
  })

  it('titles the panel with the open area instead of a second logo', async () => {
    const user = userEvent.setup()
    renderNav()

    expect(screen.getByRole('heading', { level: 2, name: 'Home' })).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: 'Manage' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Manage' })).toBeInTheDocument()
    expect(screen.getAllByRole('img', { name: 'IHP+' })).toHaveLength(1)
  })

  it('skips the organization line when the logo already names it', () => {
    renderNav({ organizationName: ' ihp+ ' })

    expect(screen.queryByText('ihp+', { exact: false })).not.toBeInTheDocument()
  })

  it('tints the calendar shortcut on its page without a second pill', () => {
    renderNav({ pathname: routes.attendanceCalendar })

    const shortcuts = within(screen.getByRole('navigation', { name: 'Shortcuts' }))
    const calendar = shortcuts.getByRole('link', { name: 'Calendar' })
    expect(calendar).toHaveAttribute('data-current', 'true')
    expect(calendar).not.toHaveAttribute('data-active')
  })

  it('has no axe violations', async () => {
    const { container } = renderNav()

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('PrimaryNav on a phone', () => {
  it('lists every area at once instead of a rail', () => {
    renderNav({ isPhone: true, access: MEMBER, pathname: routes.tasks })

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Workspace' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Work' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Tasks' })).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('navigation', { name: 'Manage' })).not.toBeInTheDocument()
  })

  it('leads with the profile and the calendar', () => {
    renderNav({ isPhone: true, access: MEMBER })

    expect(screen.getByRole('link', { name: /Dana Reyes/ })).toHaveAttribute(
      'href',
      routes.settings,
    )
    expect(screen.getByRole('link', { name: 'Calendar' })).toHaveAttribute(
      'href',
      routes.attendanceCalendar,
    )
  })

  it('has no axe violations', async () => {
    const { container } = renderNav({ isPhone: true })

    expect(await axe(container)).toHaveNoViolations()
  })
})
