import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, within } from '@/test/render'
import type { AttendanceAbsenceRow } from '../schema'
import { AbsencesTable } from './absences-table'

vi.mock('next/navigation', () => ({
  usePathname: () => '/attendance',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: vi.fn() }),
}))

const ROW: AttendanceAbsenceRow = {
  userId: 'user-1',
  userName: 'Ada Lovelace',
  workDate: '2026-09-22',
  kind: 'leave',
  leaveName: 'Vacation',
  granted: false,
  paid: true,
}

describe('AbsencesTable', () => {
  it('names the person under the day on the phone card when it shows everyone', async () => {
    const { container } = render(
      <AbsencesTable
        absences={[ROW]}
        isPending={false}
        isError={false}
        isFetching={false}
        onRetry={() => undefined}
        showPerson
      />,
    )

    const row = screen.getByRole('row', { name: /Sep 22/ })
    // Once in the desktop column and once in the phone summary.
    expect(within(row).getAllByText('Ada Lovelace')).toHaveLength(2)
    expect(within(row).getByText('On leave: Vacation')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('adds no summary line for a member reading their own days', () => {
    render(
      <AbsencesTable
        absences={[ROW]}
        isPending={false}
        isError={false}
        isFetching={false}
        onRetry={() => undefined}
      />,
    )

    expect(screen.queryByText('Ada Lovelace')).not.toBeInTheDocument()
  })
})
