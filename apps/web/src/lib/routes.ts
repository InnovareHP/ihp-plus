// Next's basePath: every route below is written without it, and next/link prepends it.
export const BASE_PATH = '/app'

export const routes = {
  dashboard: '/',
  bulletin: '/bulletin',
  directory: '/directory',
  directoryChart: '/directory/chart',
  clients: '/clients',
  bluebook: '/bluebook',
  letterhead: '/letterhead',
  drafts: '/drafts',
  library: '/library',
  websites: '/websites',
  securityDigest: '/security-emails',
  tasks: '/tasks',
  attendance: '/attendance',
  attendanceTeam: '/attendance/team',
  attendanceCalendar: '/attendance/calendar',
  attendanceLeave: '/attendance/leave',
  onboarding: '/onboarding',
  requests: '/requests',
  requestApprovals: '/requests/approvals',
  requestForms: '/requests/forms',
  evaluations: '/evaluations',
  evaluationTracker: '/evaluations/assigned',
  evaluationForms: '/evaluations/forms',
  hiring: '/hiring',
  hiringApplicants: '/hiring/applicants',
  hiringForms: '/hiring/forms',
  hiringScorecards: '/hiring/scorecards',
  hiringReports: '/hiring/reports',
  hiringSettings: '/hiring/settings',
  careers: '/careers',
  organization: '/organization',
  folderAccess: '/folder-access',
  shop: '/shop',
  settings: '/settings',
  login: '/login',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  verifyEmail: '/verify-email',
  acceptInvitation: '/accept-invitation',
  clientContract: '/contract',
} as const

export type Route = (typeof routes)[keyof typeof routes]

/**
 * The organization screen is one page of tabs rather than four routes: overview, members,
 * departments and invitations are all the same subject, and splitting them meant four page
 * loads to do one job. The tab is a query param so each is still a deep link.
 */
export const ORGANIZATION_TABS = [
  'overview',
  'members',
  'departments',
  'invitations',
  'onboarding',
] as const

export type OrganizationTab = (typeof ORGANIZATION_TABS)[number]

/** The admin half of attendance is one screen of tabs, from today's board to contractors' bills. */
export const ATTENDANCE_TABS = [
  'today',
  'timesheets',
  'calendar',
  'shifts',
  'kpis',
  'summaries',
  'monthly',
] as const

export type AttendanceTab = (typeof ATTENDANCE_TABS)[number]

/** Clients splits the same way: the book of clients, what they signed, and what it costs. */
export const CLIENT_TABS = ['clients', 'contracts', 'rates'] as const

export type ClientTab = (typeof CLIENT_TABS)[number]

/** Websites keeps the IT department's daily checks and the admins' traffic reports side by side. */
export const WEBSITE_TABS = ['checks', 'analytics'] as const

export type WebsiteTab = (typeof WEBSITE_TABS)[number]

export function clientTab(tab: ClientTab) {
  return tab === 'clients' ? routes.clients : `${routes.clients}?tab=${tab}`
}

export function organizationTab(tab: OrganizationTab) {
  return tab === 'overview' ? routes.organization : `${routes.organization}?tab=${tab}`
}

// A "next" value from the query string is attacker-controlled, so only in-app paths pass.
export function safeNextRoute(value: string | null, fallback: string = routes.dashboard) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : fallback
}

// Static segments rather than a bare /requests/[id]: the queue and the builder sit under the
// same prefix, and a literal segment keeps them from ever colliding with an id.
/** One post on the board, with its replies open: what a mention email links to. */
export function bulletinPostRoute(postId: string) {
  return `${routes.bulletin}?post=${encodeURIComponent(postId)}`
}

export const NEW_SHOP_PRODUCT_ROUTE = '/shop/new'

export function shopProductRoute(productId: string) {
  return `/shop/${encodeURIComponent(productId)}`
}

export const SHOP_TABS = [
  'products',
  'orders',
  'resolutions',
  'sales',
  'discounts',
  'suppliers',
  'settings',
] as const
export type ShopTab = (typeof SHOP_TABS)[number]

/** The shop page's orders tab, where the order list lives. */
export const SHOP_ORDERS_ROUTE = '/shop?tab=orders'

// "orders" is a literal segment, so it outranks the [productId] route beside it.
export function shopOrderRoute(orderId: string) {
  return `/shop/orders/${encodeURIComponent(orderId)}`
}

export function newRequestRoute(formId: string) {
  return `${routes.requests}/new/${formId}`
}

export function requestRoute(submissionId: string) {
  return `${routes.requests}/view/${submissionId}`
}

export function requestFormRoute(formId: string) {
  return `${routes.requestForms}/${formId}`
}

export const NEW_REQUEST_FORM_ROUTE = `${routes.requestForms}/new`

export function evaluationRoute(evaluationId: string) {
  return `${routes.evaluations}/view/${evaluationId}`
}

export function fillEvaluationRoute(evaluationId: string) {
  return `${routes.evaluations}/fill/${evaluationId}`
}

export function evaluationFormRoute(formId: string) {
  return `${routes.evaluationForms}/${formId}`
}

export const NEW_EVALUATION_FORM_ROUTE = `${routes.evaluationForms}/new`

export function postingRoute(postingId: string) {
  return `${routes.hiring}/postings/${postingId}`
}

export const NEW_POSTING_ROUTE = `${routes.hiring}/postings/new`

export function applicationFormRoute(formId: string) {
  return `${routes.hiringForms}/${formId}`
}

export const NEW_APPLICATION_FORM_ROUTE = `${routes.hiringForms}/new`

export function draftRoute(draftId: string) {
  return `${routes.drafts}/${draftId}`
}

export function scorecardFormRoute(formId: string) {
  return `${routes.hiringScorecards}/${formId}`
}

export const NEW_SCORECARD_FORM_ROUTE = `${routes.hiringScorecards}/new`

export function interviewRoute(interviewId: string) {
  return `${routes.hiring}/interviews/${interviewId}`
}

export function careersPostingRoute(slug: string) {
  return `${routes.careers}/${slug}`
}

export function applicationStatusRoute(applicationId: string, signature: string) {
  return `${routes.careers}/status/${applicationId}/${signature}`
}

export function applicationRoute(applicationId: string) {
  return `${routes.hiring}/applications/${applicationId}`
}

export function invitationRoute(invitationId: string) {
  return `${routes.acceptInvitation}/${invitationId}`
}

// The address rides along so the page can name the inbox to open and resend to it.
export function verifyEmailRoute(email: string, next?: string) {
  const query = new URLSearchParams({ email })
  if (next) query.set('next', next)
  return `${routes.verifyEmail}?${query.toString()}`
}

export function clientContractRoute(contractId: string, signature: string) {
  return `${routes.clientContract}/${contractId}/${signature}`
}

// Open with or without a session: a manager opening a client link sees what the client sees, and
// accepting an invitation needs the session the guard would otherwise bounce to the dashboard.
export const SHARED_ROUTES: readonly Route[] = [
  routes.clientContract,
  routes.acceptInvitation,
  routes.careers,
]

export function isSharedRoute(pathname: string) {
  return SHARED_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`))
}

// The (auth) route group is invisible in the URL, so the guard matches these prefixes instead.
export const PUBLIC_ROUTES: readonly Route[] = [
  routes.login,
  routes.forgotPassword,
  routes.resetPassword,
  routes.verifyEmail,
]

export function isPublicRoute(pathname: string) {
  return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`))
}

// OAuth callbacks and Better Auth's own base are real browser URLs, so they carry the basePath.
export function withBasePath(route: string) {
  return route === '/' ? BASE_PATH : `${BASE_PATH}${route}`
}

export const AUTH_BASE_PATH = withBasePath('/api/auth')

/** A supplier contract, served to admins only by the portal; a plain href, so basePath is written in. */
export function supplierContractUrl(contractId: string) {
  return withBasePath(`/api/suppliers/contracts/${encodeURIComponent(contractId)}`)
}

/** The order PDF a supplier would get, served to admins only; a plain href, so basePath is written in. */
export function supplierOrderPdfUrl(orderId: string) {
  return withBasePath(`/api/shop/orders/${encodeURIComponent(orderId)}/supplier-pdf`)
}

/**
 * A task file's permanent link: the route signs a fresh storage URL on every open, so the link
 * never expires the way a presigned one does. A plain href, so basePath is written in here.
 */
export function taskAttachmentUrl(attachmentId: string) {
  return withBasePath(`/api/tasks/attachments/${encodeURIComponent(attachmentId)}`)
}

/** A request's file answer, signed afresh on every open like a task file. */
export function requestFileHref(submissionId: string, fieldId: string) {
  return withBasePath(
    `/api/requests/${encodeURIComponent(submissionId)}/files/${encodeURIComponent(fieldId)}`,
  )
}

/** An offer letter as HR opens it; signed afresh per click like an application file. */
export function offerLetterHref(offerId: string) {
  return withBasePath(`/api/hiring/offers/${encodeURIComponent(offerId)}/letter`)
}

/** The same letter for the applicant, authorised by their signed status link instead of a session. */
export function publicOfferLetterHref(applicationId: string, signature: string, offerId: string) {
  return withBasePath(
    `/api/careers/offers/${encodeURIComponent(applicationId)}/${encodeURIComponent(signature)}/${encodeURIComponent(offerId)}`,
  )
}

/** A file sent with an application; the route signs a short-lived storage link per click. */
export function applicationFileHref(attachmentId: string) {
  return withBasePath(`/api/hiring/attachments/${encodeURIComponent(attachmentId)}`)
}

/** Today's picture of a website for one round; the version busts the private cache on a recheck. */
export function websiteSnapshotHref(
  websiteId: string,
  round: string,
  size: 'thumb' | 'full',
  version: string,
) {
  const query = new URLSearchParams({ size, v: version })
  return withBasePath(
    `/api/websites/snapshots/${encodeURIComponent(websiteId)}/${encodeURIComponent(round)}?${query}`,
  )
}

/** A security issue's header picture, as IT previews it before it goes out. */
export function securityDigestImageHref(issueId: string) {
  return withBasePath(`/api/security-digest/images/${encodeURIComponent(issueId)}`)
}

/** Where a round's capture is handed off, so the browser runs in its own function. */
export const WEBSITE_SNAPSHOT_CAPTURE_PATH = '/api/websites/snapshots/capture'

/** A customer or proof file stored by the shop, opened through the portal; basePath is written in. */
export function shopFileUrl(key: string) {
  return withBasePath(`/api/shop/files/${encodeURIComponent(key)}`)
}
