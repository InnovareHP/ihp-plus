import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, within } from '@/test/render'
import type { AttendanceCorrectionRow } from '../schema'
import { MyCorrectionsTable } from './my-corrections-table'

vi.mock('next/navigation', () => ({
  usePathname: () => '/attendance',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

function renderTable(corrections: readonly AttendanceCorrectionRow[]) {
  return render(
    <MyCorrectionsTable
      corrections={corrections}
      isPending={false}
      isError={false}
      isFetching={false}
      onRetry={vi.fn()}
      onWithdraw={vi.fn()}
    />,
  )
}

describe('MyCorrectionsTable', () => {
  it("sums a request up for the phone card with the admin's answer under it", async () => {
    const { container } = renderTable([
      {
        id: 'c-1',
        userId: 'user-1',
        userName: 'Ada Lovelace',
        workDate: '2026-11-30',
        clockInTime: '09:00',
        clockOutTime: '17:00',
        breakMinutes: 30,
        reason: 'Forgot to clock out',
        status: 'rejected',
        decisionNote: 'No shift that day',
        decidedBy: 'Grace',
        decidedAt: '2026-12-01T10:00:00.000Z',
        createdAt: '2026-11-30T18:00:00.000Z',
        canDecide: false,
        isMine: true,
      },
    ])

    const row = within(screen.getByRole('row', { name: /Nov 30/ }))
    expect(
      row.getByRole('cell', { name: '09:00–17:00, 30 min break Grace: No shift that day' }),
    ).toBeInTheDocument()
    expect(row.getByRole('cell', { name: '09:00–17:00, 30 min break' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
