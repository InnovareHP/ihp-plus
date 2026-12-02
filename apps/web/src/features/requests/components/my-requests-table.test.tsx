import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, within } from '@/test/render'
import { DEFAULT_MY_REQUEST_QUERY, type RequestRow } from '../schema'
import { MyRequestsTable } from './my-requests-table'

const rpc = vi.hoisted(() => ({ listMyRequests: vi.fn(), withdrawRequest: vi.fn() }))

vi.mock('../rpc', () => rpc)
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/requests',
}))

const PENDING: RequestRow = {
  id: 'req-1',
  formId: 'form-1',
  formName: 'Equipment request',
  fields: [
    {
      id: 'item',
      type: 'text',
      label: 'Item needed',
      help: '',
      placeholder: '',
      required: true,
      options: [],
    },
  ],
  values: { item: 'Laptop' },
  requesterId: 'user-1',
  requesterName: 'Ada Lovelace',
  teamName: 'Information Technology',
  status: 'pending',
  decidedBy: undefined,
  decidedAt: undefined,
  decisionNote: undefined,
  createdAt: '2026-09-05T09:00:00Z',
  canDecide: true,
  isMine: false,
  canCancel: false,
  timeOff: false,
  cancelledBy: undefined,
  cancelledAt: undefined,
  cancellationNote: undefined,
}

function page(rows: RequestRow[]) {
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

describe('MyRequestsTable', () => {
  it('adds the decision under a decided request on the phone card, and nothing under a pending one', async () => {
    rpc.listMyRequests.mockResolvedValue(
      page([
        { ...PENDING, isMine: true, canDecide: false },
        {
          ...PENDING,
          id: 'req-3',
          formName: 'Laptop request',
          status: 'rejected',
          decidedBy: 'Grace Hopper',
          decisionNote: 'Use the spare in the cupboard.',
        },
      ]),
    )
    const { container } = render(
      <MyRequestsTable
        query={DEFAULT_MY_REQUEST_QUERY}
        setQuery={() => undefined}
        clearFilters={() => undefined}
      />,
    )

    const decided = await screen.findByRole('row', { name: /Laptop request/ })
    // Once in the desktop column and once in the phone summary.
    expect(within(decided).getAllByText('Use the spare in the cupboard.')).toHaveLength(2)
    const pending = screen.getByRole('row', { name: /Equipment request/ })
    expect(within(pending).queryByText(/Decided by/)).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
