import { z } from 'zod'
import { clockToMinutes } from '@ihp/clock'

/** The two moments a day the IT lead checks every site: arriving and leaving. */
export const CHECK_ROUNDS = ['clock_in', 'clock_out'] as const
export type CheckRound = (typeof CHECK_ROUNDS)[number]

export const CHECK_ROUND_LABELS: Record<CheckRound, string> = {
  clock_in: 'Time in',
  clock_out: 'Time out',
}

export const CHECK_STATUSES = ['up', 'issue', 'down'] as const
export type CheckStatus = (typeof CHECK_STATUSES)[number]

export const CHECK_STATUS_LABELS: Record<CheckStatus, string> = {
  up: 'Running',
  issue: 'Issue',
  down: 'Down',
}

export const CHECK_STATUS_COLORS: Record<CheckStatus, string> = {
  up: 'teal',
  issue: 'yellow',
  down: 'red',
}

/** The lead's hand checks: pages and buttons each shift, the form email once per site. */
export const MANUAL_RESULTS = ['pass', 'fail'] as const
export type ManualResult = (typeof MANUAL_RESULTS)[number]

export const MANUAL_RESULT_LABELS: Record<ManualResult, string> = {
  pass: 'Pass',
  fail: 'Fail',
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/
const MONTH_KEY = /^\d{4}-(0[1-9]|1[0-2])$/

export const dateKeySchema = z.string().regex(DATE_KEY, 'Pick a valid date.')
export const monthKeySchema = z.string().regex(MONTH_KEY, 'Pick a month.')

// Only http and https: anything else is not a website a browser or the probe can open.
const websiteUrl = z
  .string()
  .trim()
  .min(1, 'Enter the website address.')
  .pipe(z.url({ protocol: /^https?$/, message: 'Enter a full address starting with https://.' }))

export const websiteDraftSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name the website.')
    .max(120, 'Keep the name under 120 characters.'),
  url: websiteUrl,
  clientId: z.string(),
  notes: z.string().max(1000, 'Keep notes under 1,000 characters.'),
})

export type WebsiteDraftInput = z.input<typeof websiteDraftSchema>
export type WebsiteDraftValues = z.output<typeof websiteDraftSchema>

export const updateWebsiteSchema = websiteDraftSchema.extend({ id: z.string().min(1) })
export type UpdateWebsiteValues = z.output<typeof updateWebsiteSchema>

export const EMPTY_WEBSITE_DRAFT: WebsiteDraftInput = { name: '', url: '', clientId: '', notes: '' }

export const recordCheckSchema = z.object({
  websiteId: z.string().min(1),
  round: z.enum(CHECK_ROUNDS),
  status: z.enum(CHECK_STATUSES),
  note: z.string().trim().max(500, 'Keep the note under 500 characters.'),
})

export type RecordCheckValues = z.output<typeof recordCheckSchema>

// A site marked anything but running needs a reason, or the month's file says nothing useful.
export const checkNoteFormSchema = recordCheckSchema
  .pick({ status: true, note: true })
  .refine((values) => values.status === 'up' || values.note.length > 0, {
    path: ['note'],
    message: 'Say what is wrong so the next person knows.',
  })

export type CheckNoteFormInput = z.input<typeof checkNoteFormSchema>

// An empty websiteId is every site; one id narrows the report to that site.
export const exportMonthSchema = z.object({ month: monthKeySchema, websiteId: z.string() })
export type ExportMonthValues = z.output<typeof exportMonthSchema>

// Every field is optional so one click saves one thing without resending the rest.
export const saveShiftCheckSchema = z.object({
  websiteId: z.string().min(1),
  pagesButtons: z.enum(MANUAL_RESULTS).optional(),
  formEmail: z.enum(MANUAL_RESULTS).optional(),
  findings: z.string().trim().max(1000, 'Keep findings under 1,000 characters.').optional(),
  action: z.string().trim().max(1000, 'Keep this under 1,000 characters.').optional(),
})
export type SaveShiftCheckValues = z.output<typeof saveShiftCheckSchema>

// No result clears those sites again, which is how the bulk pass is undone.
export const markPagesButtonsSchema = z.object({
  websiteIds: z.array(z.string().min(1)).min(1).max(500),
  pagesButtons: z.literal('pass').optional(),
})
export type MarkPagesButtonsValues = z.output<typeof markPagesButtonsSchema>

export const findingsFormSchema = z.object({
  findings: z.string().trim().max(1000, 'Keep findings under 1,000 characters.'),
  action: z.string().trim().max(1000, 'Keep this under 1,000 characters.'),
})
export type FindingsFormInput = z.input<typeof findingsFormSchema>

// A native time input always answers in 24-hour HH:mm, whatever the reader's locale shows.
const clockTimeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter the time the check ran.')

// A round left out keeps the time it has, so one form edits either round or both.
const checkTimesShape = z.object({
  clock_in: clockTimeSchema.optional(),
  clock_out: clockTimeSchema.optional(),
})

// Morning times belong to the night before, so they sort after every evening time.
function shiftMinutes(time: string): number {
  const minutes = clockToMinutes(time) ?? 0
  return minutes < 12 * 60 ? minutes + 24 * 60 : minutes
}

function timeOutAfterTimeIn(values: z.output<typeof checkTimesShape>, ctx: z.RefinementCtx) {
  if (values.clock_in && values.clock_out) {
    if (shiftMinutes(values.clock_out) <= shiftMinutes(values.clock_in)) {
      ctx.addIssue({
        code: 'custom',
        path: ['clock_out'],
        message: 'Time out has to be after time in.',
      })
    }
  }
}

export const checkTimesFormSchema = checkTimesShape.superRefine(timeOutAfterTimeIn)
export type CheckTimesFormInput = z.input<typeof checkTimesFormSchema>

// No websiteId is every site checked that day, the way a round runs.
export const editCheckTimesSchema = checkTimesShape
  .extend({ websiteId: z.string().min(1).optional(), date: dateKeySchema })
  .superRefine(timeOutAfterTimeIn)
  .refine((values) => Boolean(values.clock_in || values.clock_out), 'Enter a time to change.')
export type EditCheckTimesValues = z.output<typeof editCheckTimesSchema>

export const exportDayReportSchema = z.object({ date: dateKeySchema })
export type ExportDayReportValues = z.output<typeof exportDayReportSchema>

export interface DayReportFile {
  fileName: string
  bytes: Uint8Array
}

export const itTeamSchema = z.object({ itTeamId: z.string() })
export type ItTeamValues = z.output<typeof itTeamSchema>

export interface WebsiteCheckRow {
  status: CheckStatus
  httpStatus: number | undefined
  responseMs: number | undefined
  error: string
  note: string
  checkedByName: string
  checkedAt: string
}

export interface ShiftCheckRow {
  pagesButtons: ManualResult | undefined
  findings: string
  action: string
}

export interface FormEmailRow {
  result: ManualResult
  testedAt: string
}

export const EMPTY_SHIFT_CHECK: ShiftCheckRow = {
  pagesButtons: undefined,
  findings: '',
  action: '',
}

export interface WebsiteRow {
  id: string
  name: string
  url: string
  clientId: string
  clientName: string
  notes: string
  checks: Partial<Record<CheckRound, WebsiteCheckRow>>
  /** When today's picture of each round was taken; past days have none, they are not kept. */
  snapshots: Partial<Record<CheckRound, string>>
  shift: ShiftCheckRow
  /** The latest form test up to this day, since it is done once rather than every shift. */
  formEmail: FormEmailRow | undefined
}

export interface Checklist {
  date: string
  today: string
  timeZone: string
  /** Off when storage, the secret or a browser is missing, so cards never wait on a picture. */
  snapshotsEnabled: boolean
  websites: WebsiteRow[]
}

export interface WebsitesAccess {
  canCheck: boolean
  canManage: boolean
  canConfigure: boolean
  itTeamId: string | undefined
}

export interface ClientOption {
  id: string
  name: string
}

/** One website on one day of the month, both rounds side by side, as the CSV wants it. */
export interface MonthExportRow {
  date: string
  website: string
  url: string
  client: string
  checks: Partial<Record<CheckRound, WebsiteCheckRow>>
}

export interface MonthExport {
  month: string
  timeZone: string
  /** Set when the report covers one site, so the file can be named after it. */
  websiteName: string | undefined
  rows: MonthExportRow[]
}

export interface WebsiteOption {
  id: string
  name: string
  /** Taken off the list since; still reportable for the months it was watched. */
  removed: boolean
}

/** Who a check is recorded against when nobody pressed the button. */
export const AUTOMATIC_CHECKER_ID = 'automatic'
export const AUTOMATIC_CHECKER_NAME = 'Automatic check'
