import { describe, expect, it } from 'vitest'
import { breadcrumbsFor, isGroupOpen, isNavItemActive, visibleSections } from './navigation'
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
    expect(
      itemIn(NOBODY, 'workspace', 'Time clock')?.children?.map((child) => child.href),
    ).toContain(routes.attendanceCalendar)
  })

  it('hides the admin section from someone who cannot manage the organization', () => {
    expect(visibleSections(NOBODY).map((section) => section.id)).toEqual(['workspace', 'work'])
    expect(visibleSections(ADMIN).map((section) => section.id)).toEqual([
      'workspace',
      'work',
      'admin',
    ])
  })

  it('keeps the everyday pages one click away', () => {
    expect(hrefsIn(NOBODY, 'workspace')).toEqual([
      routes.dashboard,
      routes.bulletin,
      routes.directory,
      routes.clients,
      routes.tasks,
      routes.attendance,
      routes.bluebook,
      routes.letterhead,
      routes.library,
    ])
  })

  it('shows website checks to the IT department and admins, and to nobody else', () => {
    expect(hrefsIn(NOBODY, 'workspace')).not.toContain(routes.websites)
    expect(hrefsIn(HR, 'workspace')).not.toContain(routes.websites)
    expect(hrefsIn(IT, 'workspace')).toContain(routes.websites)
    expect(hrefsIn(ADMIN, 'workspace')).toContain(routes.websites)
  })

  it('shows security emails to the IT department and admins, and to nobody else', () => {
    expect(hrefsIn(HR, 'workspace')).not.toContain(routes.securityDigest)
    expect(hrefsIn(IT, 'workspace')).toContain(routes.securityDigest)
    expect(hrefsIn(ADMIN, 'workspace')).toContain(routes.securityDigest)
  })

  it('shows hiring under Admin to owners, admins and HR, and to nobody else', () => {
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
    // HR gets an Admin section holding Hiring alone: the organization pages stay admin-only.
    expect(hrefsIn(HR, 'admin')).toEqual([routes.hiring])
    expect(hrefsIn(ADMIN, 'admin')).toEqual([
      routes.hiring,
      routes.organization,
      routes.drafts,
      routes.shop,
      routes.folderAccess,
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

  it('shows a manager hiring, the organization page, contracts, the shop and folder access', () => {
    // Overview, members, departments, invitations and approvers are tabs on one page, so they
    // are one link; folder access is a page of its own and earns the second.
    expect(hrefsIn(ADMIN, 'admin')).toEqual([
      routes.hiring,
      routes.organization,
      routes.drafts,
      routes.shop,
      routes.folderAccess,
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
  })

  it('leaves landing pages and ungrouped pages without breadcrumbs', () => {
    expect(breadcrumbsFor(routes.dashboard)).toEqual([])
    expect(breadcrumbsFor(routes.clients)).toEqual([])
    expect(breadcrumbsFor(routes.organization)).toEqual([])
    expect(breadcrumbsFor(routes.requests)).toEqual([])
    expect(breadcrumbsFor('/nowhere')).toEqual([])
  })
})
