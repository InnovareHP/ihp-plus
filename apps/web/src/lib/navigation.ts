import {
  IconAddressBook,
  IconClipboardCheck,
  IconUsers,
  IconBriefcase,
  IconBuilding,
  IconClipboardList,
  IconClockHour4,
  IconDeviceDesktop,
  IconFileText,
  IconFolderOpen,
  IconFolders,
  IconHome,
  IconLayoutDashboard,
  IconListCheck,
  IconShieldLock,
  IconSpeakerphone,
  IconShoppingBag,
  IconUserShield,
  IconWorldCheck,
  type Icon,
} from '@tabler/icons-react'
import { routes } from './routes'

/** A page in the sidebar. Inside a group it is a child; on its own it is a row. */
export interface NavLink {
  href: string
  label: string
  description: string
  /** Only rendered for someone who can manage the organization. */
  manageOnly?: boolean
  /** Only rendered for a department approver, or an admin, who has a queue to read. */
  approverOnly?: boolean
  /** Only rendered for HR, or an admin, who runs hiring. */
  hiringOnly?: boolean
  /** Only rendered for the IT department, or an admin who picks which department that is. */
  itOnly?: boolean
  /** Reached from the rail's shortcuts, so the list skips it; search and breadcrumbs keep it. */
  shortcut?: boolean
  /** A live count beside the label; the shell decides what renders it. */
  badge?: 'bulletinUnread'
}

export interface NavItem extends NavLink {
  icon: Icon
  /**
   * Pages that belong to this area. A group is one collapsed row until the user is inside it,
   * which is what keeps the sidebar short as the app grows.
   */
  children?: readonly NavLink[]
}

export interface NavSection {
  id: string
  label: string
  /** The rail shows each section as an area: this icon over a short label. */
  icon: Icon
  railLabel: string
  items: readonly NavItem[]
  /** Only rendered for someone who can manage the organization. */
  manageOnly?: boolean
}

export interface NavAccess {
  canManageOrganization: boolean
  canApproveRequests: boolean
  canManageHiring: boolean
  canViewWebsites: boolean
}

export const NAV_SECTIONS: readonly NavSection[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    icon: IconHome,
    railLabel: 'Home',
    items: [
      {
        href: routes.dashboard,
        label: 'Dashboard',
        description: 'Your day at a glance',
        icon: IconLayoutDashboard,
      },
      {
        href: routes.bulletin,
        label: 'Bulletin board',
        description: 'Company news, reactions and replies',
        icon: IconSpeakerphone,
        badge: 'bulletinUnread',
      },
      {
        href: routes.directory,
        label: 'Directory',
        description: 'Who works here',
        icon: IconUsers,
      },
      {
        href: routes.bluebook,
        label: 'Documents',
        description: 'Policies, the SharePoint library and the letterhead',
        icon: IconFolderOpen,
        children: [
          {
            href: routes.bluebook,
            label: 'Bluebook',
            description: 'Policies and forms',
          },
          {
            href: routes.library,
            label: 'Internal library',
            description: 'Every document the company keeps in SharePoint',
          },
          {
            href: routes.letterhead,
            label: 'Letterhead',
            description: 'Put the letterhead on a PDF or Word file',
          },
        ],
      },
    ],
  },
  {
    // Not "My work": admins also manage the team's attendance, forms and evaluations here.
    id: 'work',
    label: 'Work',
    icon: IconListCheck,
    railLabel: 'Work',
    items: [
      {
        href: routes.tasks,
        label: 'Tasks',
        description: 'Projects and what is left to do',
        icon: IconListCheck,
      },
      {
        href: routes.attendance,
        label: 'Time clock',
        description: 'Clock in, take a break, see your hours',
        icon: IconClockHour4,
        children: [
          {
            href: routes.attendance,
            label: 'My time clock',
            description: 'Clock in, take a break, see your hours',
          },
          {
            href: routes.attendanceCalendar,
            label: 'Calendar',
            description: 'Holidays, leave and your days by month',
            shortcut: true,
          },
          {
            href: routes.attendanceLeave,
            label: 'Leave',
            description: 'Days left on each kind of leave this year',
          },
          {
            href: routes.attendanceTeam,
            label: 'Team attendance',
            description: 'Who is in, timesheets and shifts',
            manageOnly: true,
          },
        ],
      },
      {
        href: routes.requests,
        label: 'Requests',
        description: 'Raise one, decide the ones that came in',
        icon: IconClipboardList,
        children: [
          {
            href: routes.requests,
            label: 'My requests',
            description: 'Raise and track your own',
          },
          {
            href: routes.requestApprovals,
            label: 'Approvals',
            description: 'Decide what came in',
            approverOnly: true,
          },
          {
            href: routes.requestForms,
            label: 'Forms',
            description: 'Build what can be asked',
            manageOnly: true,
          },
        ],
      },
      {
        href: routes.evaluations,
        label: 'Evaluations',
        description: 'Reviews you owe and reviews you track',
        icon: IconClipboardCheck,
        children: [
          {
            href: routes.evaluations,
            label: 'My evaluations',
            description: 'People you have to evaluate',
          },
          {
            href: routes.evaluationTracker,
            label: 'Assigned',
            description: 'Who has and has not answered',
            manageOnly: true,
          },
          {
            href: routes.evaluationForms,
            label: 'Forms',
            description: 'Build what is asked about someone',
            manageOnly: true,
          },
        ],
      },
    ],
  },
  {
    id: 'it',
    label: 'IT',
    icon: IconDeviceDesktop,
    railLabel: 'IT',
    items: [
      {
        href: routes.websites,
        label: 'Websites',
        description: 'Daily checks of client websites, and their traffic for admins',
        icon: IconWorldCheck,
        itOnly: true,
      },
      {
        href: routes.securityDigest,
        label: 'Security emails',
        description: 'Weekly AI-written security tips, reviewed by IT',
        icon: IconShieldLock,
        itOnly: true,
      },
    ],
  },
  {
    // Not manageOnly as a whole: HR runs hiring without being admins, so they see this section
    // with Hiring alone in it, while the rest stays admin-only item by item.
    id: 'admin',
    // Not "Admin": HR runs hiring here without being admins.
    label: 'Manage',
    icon: IconUserShield,
    railLabel: 'Manage',
    items: [
      {
        href: routes.clients,
        label: 'Clients',
        description: 'Accounts and follow-ups',
        icon: IconAddressBook,
        manageOnly: true,
      },
      {
        href: routes.drafts,
        label: 'Contract drafts',
        description: 'Turn a proposal into a contract with the AI',
        icon: IconFileText,
        manageOnly: true,
      },
      {
        href: routes.folderAccess,
        label: 'Folder access',
        description: 'Who outside the company can open a client folder',
        icon: IconFolders,
        manageOnly: true,
      },
      {
        href: routes.organization,
        label: 'Organization',
        description: 'People, departments and invites',
        icon: IconBuilding,
        manageOnly: true,
      },
      {
        href: routes.hiring,
        label: 'Hiring',
        description: 'Job postings, applicants and the stages they move through',
        icon: IconBriefcase,
        hiringOnly: true,
        children: [
          {
            href: routes.hiring,
            label: 'Job postings',
            description: 'Write, open and close them',
            hiringOnly: true,
          },
          {
            href: routes.hiringApplicants,
            label: 'Applicants',
            description: 'Everyone who applied, across postings',
            hiringOnly: true,
          },
          {
            href: routes.hiringForms,
            label: 'Application forms',
            description: 'The questions a posting asks',
            hiringOnly: true,
          },
          {
            href: routes.hiringScorecards,
            label: 'Scorecards',
            description: 'What interviewers judge',
            hiringOnly: true,
          },
          {
            href: routes.hiringReports,
            label: 'Reports',
            description: 'Time to hire, the stage funnel and offers',
            hiringOnly: true,
          },
          {
            href: routes.hiringSettings,
            label: 'Settings',
            description: 'Who runs hiring and the default stages',
            hiringOnly: true,
          },
        ],
      },
      {
        href: routes.shop,
        label: 'Shop',
        description: 'Print products and their prices in the online shop',
        icon: IconShoppingBag,
        manageOnly: true,
      },
    ],
  },
]

// Settings is deliberately absent: the account menu and the profile button at the foot of the
// sidebar both reach it, and a third entry only lengthened the list.

export function visibleSections(access: NavAccess): NavSection[] {
  return NAV_SECTIONS.filter((section) => !section.manageOnly || access.canManageOrganization)
    .map((section) => ({ ...section, items: itemsFor(section, access) }))
    .filter((section) => section.items.length > 0)
}

function itemsFor(section: NavSection, access: NavAccess): NavItem[] {
  return section.items.flatMap((item) => {
    if (!canSee(item, access)) return []
    if (!item.children) return [item]

    const children = item.children.filter((child) => canSee(child, access))
    if (children.length === 0) return []

    // One reachable page is not an area: an ordinary member gets "Requests" as a plain row
    // rather than a disclosure that opens onto a single link.
    if (children.length === 1) {
      const only = children[0] as NavLink
      return [{ ...item, href: only.href, description: only.description, children: undefined }]
    }

    return [{ ...item, children }]
  })
}

function canSee(item: NavLink, access: NavAccess) {
  if (item.manageOnly && !access.canManageOrganization) return false
  if (item.approverOnly && !access.canApproveRequests) return false
  if (item.hiringOnly && !access.canManageHiring) return false
  if (item.itOnly && !access.canViewWebsites) return false
  return true
}

/** The section holding the page, so the panel opens on the area the user is already in. */
/** The area holding this page, or nothing for a page outside the sidebar such as settings. */
export function pageAreaFor(pathname: string, sections: readonly NavSection[]) {
  const hrefs = (section: NavSection) =>
    section.items.flatMap((item) => [item.href, ...(item.children ?? []).map((c) => c.href)])
  const exact = sections.find((section) => hrefs(section).includes(pathname))
  // A detail page such as one task sits under its list, so the longest matching prefix wins.
  const nested = sections
    .flatMap((section) => hrefs(section).map((href) => ({ id: section.id, href })))
    .filter(({ href }) => href !== '/' && pathname.startsWith(`${href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]
  return exact?.id ?? nested?.id
}

export function areaFor(pathname: string, sections: readonly NavSection[]) {
  return pageAreaFor(pathname, sections) ?? sections[0]?.id
}

// Sections list their routes flat, so a parent must not light up for its child's page.
export function isNavItemActive(pathname: string, href: string) {
  return pathname === href
}

/** A group opens itself for the page the user is on; closing it again is their business. */
export function isGroupOpen(pathname: string, item: NavItem) {
  return Boolean(item.children?.some((child) => !child.shortcut && child.href === pathname))
}

export interface Crumb {
  label: string
  href?: string
}

// A group's first child is its landing page; every sibling breadcrumbs back to it, and pages
// outside a group stay flat.
export function breadcrumbsFor(pathname: string): Crumb[] {
  for (const section of NAV_SECTIONS) {
    for (const item of section.items) {
      const child = item.children?.find((candidate) => candidate.href === pathname)
      const landing = item.children?.[0]
      if (!child || !landing || landing.href === child.href) continue

      return [{ label: item.label, href: landing.href }, { label: child.label }]
    }
  }

  return []
}
