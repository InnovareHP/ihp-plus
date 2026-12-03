import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, within } from '@/test/render'
import type { FormRow } from '../schema'
import { FormsTable } from './forms-table'

const rpc = vi.hoisted(() => ({
  listForms: vi.fn(),
  setFormStatus: vi.fn(),
  deleteForm: vi.fn(),
  getForm: vi.fn(),
  saveForm: vi.fn(),
}))
const organization = vi.hoisted(() => ({ listTeams: vi.fn() }))

vi.mock('../rpc', () => rpc)
vi.mock('@/features/organization/actions', () => organization)
vi.mock('next/navigation', () => ({
  usePathname: () => '/hiring/scorecards',
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}))

const FORM: FormRow = {
  id: 'form-1',
  kind: 'scorecard',
  name: 'Standard interview scorecard',
  description: '',
  status: 'published',
  fields: [],
  teams: [],
  submissionCount: 4,
  updatedAt: '2026-09-29T00:00:00.000Z',
  timeOff: false,
  leaveAllowance: undefined,
}

function pageOf(rows: FormRow[]) {
  return {
    rows,
    pageInfo: {
      page: 1,
      pageSize: 25,
      total: rows.length,
      pageCount: 1,
      hasPrevious: false,
      hasNext: false,
    },
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  organization.listTeams.mockResolvedValue({ ok: true, data: [] })
})

describe('FormsTable', () => {
  it('says how often each form is used, in words, for the phone card', async () => {
    rpc.listForms.mockResolvedValue(
      pageOf([
        FORM,
        { ...FORM, id: 'form-2', name: 'Technical scorecard', submissionCount: 1 },
        { ...FORM, id: 'form-3', name: 'Draft scorecard', submissionCount: 0 },
      ]),
    )
    const { container } = render(<FormsTable kind="scorecard" />)

    const first = await screen.findByRole('row', { name: /Standard interview scorecard/ })
    expect(within(first).getByText('4 postings')).toBeInTheDocument()
    expect(
      within(screen.getByRole('row', { name: /Technical scorecard/ })).getByText('1 posting'),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('row', { name: /Draft scorecard/ })).getByText('No postings yet'),
    ).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('names the departments a request form reaches in one line, not a badge each', async () => {
    const teams = ['Care Management', 'Finance', 'Executive', 'Member Services'].map(
      (name, index) => ({ id: `team-${index}`, name, memberCount: 3, createdAt: '2026-01-01' }),
    )
    organization.listTeams.mockResolvedValue({ ok: true, data: teams })
    const request = { ...FORM, kind: 'request' as const, fields: [], submissionCount: 0 }
    rpc.listForms.mockResolvedValue(
      pageOf([
        { ...request, name: 'Equipment request', teams },
        { ...request, id: 'form-2', name: 'Expense reimbursement', teams: teams.slice(0, 3) },
        { ...request, id: 'form-3', name: 'Badge request', teams: [] },
      ]),
    )
    render(<FormsTable kind="request" />)

    const equipment = await screen.findByRole('row', { name: /Equipment request/ })
    expect(
      await within(equipment).findByText('All departments · No requests yet'),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('row', { name: /Expense reimbursement/ })).getByText(
        'Care Management, Finance +1 more · No requests yet',
      ),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('row', { name: /Badge request/ })).getByText(
        'No department yet · No requests yet',
      ),
    ).toBeInTheDocument()
  })
})
