import { describe, expect, it } from 'vitest'
import {
  areaFor,
  breadcrumbsFor,
  isGroupOpen,
  isNavItemActive,
  visibleSections,
} from './navigation'
import { routes } from './routes'

const NOBODY = {
  canManageOrganization: false,
  canApproveRequests: false,
  canManageHiring: false,
  canViewWebsites: false,
}
const APPROVER = { ...NOBODY, canApproveRequests: true }
const HR = { ...NOBODY, canManageHiring: true }
const IT = { ...NOBODY, canViewWebsites: true }
const ADMIN = {
  canManageOrganization: true,
  canApproveRequests: true,
  canManageHiring: true,
  canViewWebsites: true,
}

function itemIn(access: typeof NOBODY, sectionId: string, label: string) {
  return visibleSections(access)
    .find((section) => section.id === sectionId)
    ?.items.find((item) => item.label === label)
}

function hrefsIn(access: typeof NOBODY, sectionId: string) {
  return (
    visibleSections(access)
      .find((section) => section.id === sectionId)
      ?.items.map((item) => item.href) ?? []
  )
}

describe('navigation', () => {
  it('offers the calendar to everyone under the time clock', () => {
    expect(itemIn(NOBODY, 'work', 'Time clock')?.children?.map((child) => child.href)).toContain(
      routes.attendanceCalendar,
    )
  })

  it('keeps the calendar as a rail shortcut, so the time clock group neither lists nor opens for it', () => {
    const timeClock = itemIn(NOBODY, 'work', 'Time clock')
    const calendar = timeClock?.children?.find((child) => child.href === routes.attendanceCalendar)

    expect(calendar?.shortcut).toBe(true)
    expect(timeClock && isGroupOpen(routes.attendanceCalendar, timeClock)).toBe(false)
    expect(breadcrumbsFor(routes.attendanceCalendar)).toEqual([
      { label: 'Time clock', href: routes.attendance },
      { label: 'Calendar' },
    ])
  })

  it('hides the admin section from someone who cannot manage the organization', () => {
    expect(visibleSections(NOBODY).map((section) => section.id)).toEqual(['workspace', 'work'])
    expect(visibleSections(ADMIN).map((section) => section.id)).toEqual([
      'workspace',
      'work',
      'it',
      'admin',
    ])
  })

  it('gives an ordinary member eight rows across two sections', () => {
    expect(hrefsIn(NOBODY, 'workspace')).toEqual([
      routes.dashboard,
      routes.bulletin,
      routes.directory,
      routes.bluebook,
    ])
    expect(hrefsIn(NOBODY, 'work')).toEqual([
      routes.tasks,
      routes.attendance,
      routes.requests,
      routes.evaluations,
    ])
  })

  it('files the bluebook, the library and the letterhead under one Documents row', () => {
    expect(itemIn(NOBODY, 'workspace', 'Documents')?.children?.map((child) => child.href)).toEqual([
      routes.bluebook,
      routes.library,
      routes.letterhead,
    ])
  })

  it('shows the IT area to the IT department and admins, and to nobody else', () => {
    expect(hrefsIn(NOBODY, 'it')).toEqual([])
    expect(hrefsIn(HR, 'it')).toEqual([])
    for (const access of [IT, ADMIN]) {
      expect(hrefsIn(access, 'it')).toEqual([routes.websites, routes.securityDigest])
    }
  })

  it('gives every area an icon and a short rail label', () => {
    for (const section of visibleSections(ADMIN)) {
      expect(section.icon).toBeDefined()
      expect(section.railLabel.length).toBeLessThanOrEqual(8)
    }
  })

  it('keeps clients and the shop away from everyone but admins', () => {
    const everyHref = (access: typeof NOBODY) =>
      visibleSections(access).flatMap((section) =>
        section.items.flatMap((item) => [item.href, ...(item.children ?? []).map((c) => c.href)]),
      )

    for (const access of [NOBODY, APPROVER, HR, IT]) {
      expect(everyHref(access)).not.toContain(routes.clients)
      expect(everyHref(access)).not.toContain(routes.shop)
    }
    expect(everyHref(ADMIN)).toEqual(expect.arrayContaining([routes.clients, routes.shop]))
  })

  it('shows hiring under Manage to owners, admins and HR, and to nobody else', () => {
    expect(itemIn(NOBODY, 'admin', 'Hiring')).toBeUndefined()
    expect(itemIn(APPROVER, 'admin', 'Hiring')).toBeUndefined()
    expect(itemIn(ADMIN, 'admin', 'Hiring')).toBeDefined()
    expect(itemIn(HR, 'admin', 'Hiring')?.children?.map((child) => child.href)).toEqual([
      routes.hiring,
      routes.hiringApplicants,
      routes.hiringForms,
      routes.hiringScorecards,
      routes.hiringReports,
      routes.hiringSettings,
    ])
    // HR gets a Manage section holding Hiring alone: the organization pages stay admin-only.
    expect(hrefsIn(HR, 'admin')).toEqual([routes.hiring])
    expect(hrefsIn(ADMIN, 'admin')).toEqual([
      routes.clients,
      routes.drafts,
      routes.folderAccess,
      routes.organization,
      routes.hiring,
      routes.shop,
    ])
  })

  it('collapses a group down to a plain row when only one page inside it is reachable', () => {
    const requests = itemIn(NOBODY, 'work', 'Requests')

    expect(requests?.children).toBeUndefined()
    expect(requests?.href).toBe(routes.requests)
  })

  it('groups the pages an approver can reach under one row', () => {
    expect(itemIn(APPROVER, 'work', 'Requests')?.children?.map((child) => child.href)).toEqual([
      routes.requests,
      routes.requestApprovals,
    ])
  })

  it('gives an admin every page of both areas', () => {
    expect(itemIn(ADMIN, 'work', 'Requests')?.children?.map((child) => child.href)).toEqual([
      routes.requests,
      routes.requestApprovals,
      routes.requestForms,
    ])
    expect(itemIn(ADMIN, 'work', 'Evaluations')?.children?.map((child) => child.href)).toEqual([
      routes.evaluations,
      routes.evaluationTracker,
      routes.evaluationForms,
    ])
  })

  it('orders Manage by daily client work, then people, with the shop last', () => {
    expect(hrefsIn(ADMIN, 'admin')).toEqual([
      routes.clients,
      routes.drafts,
      routes.folderAccess,
      routes.organization,
      routes.hiring,
      routes.shop,
    ])
  })

  it('leaves settings out of the sidebar, where the account menu already reaches it', () => {
    const hrefs = visibleSections(ADMIN).flatMap((section) =>
      section.items.flatMap((item) => [item.href, ...(item.children ?? []).map((c) => c.href)]),
    )

    expect(hrefs).not.toContain(routes.settings)
  })

  it('opens the group holding the page the user is on, and only that one', () => {
    const requests = itemIn(ADMIN, 'work', 'Requests')
    const evaluations = itemIn(ADMIN, 'work', 'Evaluations')

    expect(requests && isGroupOpen(routes.requestForms, requests)).toBe(true)
    expect(evaluations && isGroupOpen(routes.requestForms, evaluations)).toBe(false)
  })

  it('marks only the exact route active, so a group landing page does not light up too', () => {
    expect(isNavItemActive(routes.requestForms, routes.requestForms)).toBe(true)
    expect(isNavItemActive(routes.requestForms, routes.requests)).toBe(false)
    expect(isNavItemActive(routes.dashboard, routes.dashboard)).toBe(true)
  })

  it('breadcrumbs a page inside a group back to that group landing page', () => {
    expect(breadcrumbsFor(routes.requestForms)).toEqual([
      { label: 'Requests', href: routes.requests },
      { label: 'Forms' },
    ])
    expect(breadcrumbsFor(routes.evaluationTracker)).toEqual([
      { label: 'Evaluations', href: routes.evaluations },
      { label: 'Assigned' },
    ])
    expect(breadcrumbsFor(routes.letterhead)).toEqual([
      { label: 'Documents', href: routes.bluebook },
      { label: 'Letterhead' },
    ])
  })

  it('finds the area holding the current page, including a page nested under it', () => {
    const sections = visibleSections(ADMIN)

    expect(areaFor(routes.dashboard, sections)).toBe('workspace')
    expect(areaFor(routes.letterhead, sections)).toBe('workspace')
    expect(areaFor(routes.requestForms, sections)).toBe('work')
    expect(areaFor(`${routes.tasks}/task-1`, sections)).toBe('work')
    expect(areaFor(routes.securityDigest, sections)).toBe('it')
    expect(areaFor(routes.hiringReports, sections)).toBe('admin')
  })

  it('falls back to the first area for a page outside the sidebar', () => {
    expect(areaFor(routes.settings, visibleSections(NOBODY))).toBe('workspace')
  })

  it('leaves landing pages and ungrouped pages without breadcrumbs', () => {
    expect(breadcrumbsFor(routes.dashboard)).toEqual([])
    expect(breadcrumbsFor(routes.bluebook)).toEqual([])
    expect(breadcrumbsFor(routes.clients)).toEqual([])
    expect(breadcrumbsFor(routes.organization)).toEqual([])
    expect(breadcrumbsFor(routes.requests)).toEqual([])
    expect(breadcrumbsFor('/nowhere')).toEqual([])
  })
})
