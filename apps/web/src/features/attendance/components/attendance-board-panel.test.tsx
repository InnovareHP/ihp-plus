import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, within } from '@/test/render'
import type { AttendanceBoardRow, AttendanceDayRow } from '../schema'
import { AttendanceBoardPanel } from './attendance-board-panel'

const rpc = vi.hoisted(() => ({ getAttendanceBoard: vi.fn() }))

vi.mock('../rpc', () => rpc)
vi.mock('next/navigation', () => ({
  usePathname: () => '/attendance/team',
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams('to=2026-09-22'),
}))

const DAY: AttendanceDayRow = {
  id: 'day-1',
  userId: 'user-1',
  userName: 'Grace Reyes',
  workDate: '2026-09-22',
  clockInAt: '2026-09-22T01:20:00.000Z',
  clockOutAt: undefined,
  workedSeconds: 3 * 3600,
  breakSeconds: 0,
  lateSeconds: 20 * 60,
  status: 'recorded',
  source: 'clock',
  note: undefined,
  clockInSelfieUrl: undefined,
  clockOutSelfieUrl: undefined,
  clockInLocation: undefined,
  clockOutLocation: undefined,
  isOpen: true,
  onBreak: false,
  breaks: [],
  autoClosed: false,
}

const ROWS: AttendanceBoardRow[] = [
  {
    userId: 'user-1',
    userName: 'Grace Reyes',
    jobTitle: 'Nurse',
    day: DAY,
    state: 'in',
    offReason: undefined,
  },
  {
    userId: 'user-2',
    userName: 'Ana Cruz',
    jobTitle: undefined,
    day: undefined,
    state: 'leave',
    offReason: 'Vacation',
  },
]

beforeEach(() => {
  rpc.getAttendanceBoard.mockResolvedValue({
    rows: ROWS,
    date: '2026-09-22',
    presentCount: 1,
    lateCount: 1,
    absentCount: 0,
    leaveCount: 1,
  })
})

describe('AttendanceBoardPanel', () => {
  it('sums each person’s day in one line for the phone card', async () => {
    const { container } = render(<AttendanceBoardPanel timeZone="UTC" />)

    const grace = await screen.findByRole('row', { name: /Grace Reyes/ })
    expect(within(grace).getByText(/–\s*now · 3h.* worked/)).toBeInTheDocument()
    expect(within(grace).getByText('20m late')).toBeInTheDocument()
    expect(
      within(screen.getByRole('row', { name: /Ana Cruz/ })).getAllByText('Vacation').length,
    ).toBeGreaterThan(0)
    expect(await axe(container)).toHaveNoViolations()
  })
})
