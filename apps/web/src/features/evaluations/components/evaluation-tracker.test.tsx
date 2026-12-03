import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@/test/render'
import type { EvaluationRow } from '../schema'
import { EvaluationTracker } from './evaluation-tracker'

const rpc = vi.hoisted(() => ({
  submitEvaluation: vi.fn(),
  getEvaluation: vi.fn(),
  listMyEvaluations: vi.fn(),
  listEvaluations: vi.fn(),
  assignEvaluations: vi.fn(),
  cancelEvaluation: vi.fn(),
  listCandidates: vi.fn(),
}))
const organization = vi.hoisted(() => ({ listTeams: vi.fn() }))

vi.mock('../rpc', () => rpc)
vi.mock('@/features/organization/actions', () => organization)
vi.mock('next/navigation', () => ({
  usePathname: () => '/evaluations',
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}))

const ROW: EvaluationRow = {
  id: 'eval-1',
  formId: 'form-1',
  formName: 'Probationary review',
  fields: [],
  values: {},
  employeeId: 'user-9',
  employeeName: 'Grace Hopper',
  employeeTeam: 'Care Management',
  employeeEmploymentStatus: 'Probationary',
  evaluatorId: 'user-1',
  evaluatorName: 'Ada Lovelace',
  status: 'pending',
  dueAt: undefined,
  submittedAt: undefined,
  createdAt: '2026-01-01T00:00:00.000Z',
  canFill: false,
  isMine: false,
}

beforeEach(() => {
  vi.clearAllMocks()
  organization.listTeams.mockResolvedValue({ ok: true, data: [] })
  rpc.listEvaluations.mockResolvedValue({
    rows: [ROW],
    pageInfo: { page: 1, pageSize: 25, total: 1, pageCount: 1, hasPrevious: false, hasNext: false },
  })
})

describe('EvaluationTracker', () => {
  it('sums each evaluation up in two lines for the phone card', async () => {
    render(<EvaluationTracker />)

    const row = await screen.findByRole('row', { name: /Grace Hopper/ })
    expect(within(row).getByText('Probationary review · Ada Lovelace')).toBeInTheDocument()
    expect(within(row).getAllByText('No due date').length).toBeGreaterThan(0)
  })
})
