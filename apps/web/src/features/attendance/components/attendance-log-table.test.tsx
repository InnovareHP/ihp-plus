import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, within } from '@/test/render'
import type { AttendanceDayRow } from '../schema'
import { AttendanceLogTable } from './attendance-log-table'

vi.mock('next/navigation', () => ({
  usePathname: () => '/attendance',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

const CLOSED: AttendanceDayRow = {
  id: 'day-1',
  userId: 'user-1',
  userName: 'Ada Lovelace',
  workDate: '2026-11-30',
  clockInAt: '2026-11-30T09:00:00.000Z',
  clockOutAt: '2026-11-30T17:00:00.000Z',
  workedSeconds: 8 * 3600,
  breakSeconds: 0,
  lateSeconds: 0,
  status: 'recorded',
  source: 'clock',
  note: undefined,
  clockInSelfieUrl: undefined,
  clockOutSelfieUrl: undefined,
  clockInLocation: undefined,
  clockOutLocation: undefined,
  isOpen: false,
  onBreak: false,
  breaks: [],
  autoClosed: false,
}

function renderLog(days: readonly AttendanceDayRow[]) {
  return render(
    <AttendanceLogTable
      days={days}
      isPending={false}
      isError={false}
      isFetching={false}
      onRetry={vi.fn()}
      emptyHint="Clock in to start."
      timeZone="UTC"
    />,
  )
}

describe('AttendanceLogTable', () => {
  it('says a running day is still in progress rather than showing a zero total', () => {
    renderLog([
      {
        ...CLOSED,
        id: 'day-2',
        workDate: '2026-12-01',
        clockOutAt: undefined,
        workedSeconds: 0,
        isOpen: true,
      },
    ])

    const row = within(screen.getByRole('row', { name: /Dec 1/ }))
    expect(row.getByRole('cell', { name: 'Still in' })).toBeInTheDocument()
    expect(row.getByRole('cell', { name: 'In progress' })).toBeInTheDocument()
    expect(row.getByRole('cell', { name: '09:00 – now In progress' })).toBeInTheDocument()
    // Only the Breaks column may read 0m; Worked must not.
    expect(row.getAllByRole('cell', { name: '0m' })).toHaveLength(1)
  })

  it('shows the clock-out time and total once the day is closed', () => {
    renderLog([CLOSED])

    const row = within(screen.getByRole('row', { name: /Nov 30/ }))
    expect(row.getByRole('cell', { name: '17:00' })).toBeInTheDocument()
    expect(row.getByRole('cell', { name: '8h' })).toBeInTheDocument()
  })

  it('sums a day up in one line for the phone card, naming lateness only when late', () => {
    renderLog([CLOSED, { ...CLOSED, id: 'day-0', workDate: '2026-11-27', lateSeconds: 900 }])

    const onTime = within(screen.getByRole('row', { name: /Nov 30/ }))
    expect(onTime.getByRole('cell', { name: '09:00 – 17:00 8h' })).toBeInTheDocument()

    const late = within(screen.getByRole('row', { name: /Nov 27/ }))
    expect(late.getByRole('cell', { name: '09:00 – 17:00 · 15m late 8h' })).toBeInTheDocument()
  })

  it('opens the day with the breaks and places a phone card leaves out', async () => {
    const person = userEvent.setup()
    renderLog([
      {
        ...CLOSED,
        breakSeconds: 1800,
        clockInLocation: 'Makati City',
        breaks: [
          {
            id: 'break-1',
            startedAt: '2026-11-30T12:00:00.000Z',
            endedAt: '2026-11-30T12:30:00.000Z',
            seconds: 1800,
            isRunning: false,
          },
        ],
      },
    ])

    await person.click(screen.getByRole('button', { name: /Details for .*Nov 30/ }))

    const sheet = within(await screen.findByRole('dialog'))
    expect(sheet.getByText('12:00 – 12:30')).toBeInTheDocument()
    expect(sheet.getByText('Makati City')).toBeInTheDocument()
  })

  describe('on today', () => {
    afterEach(() => {
      vi.useRealTimers()
    })

    it("marks today's day in words, not only with the highlight", async () => {
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date('2026-11-30T10:00:00.000Z'))
      const { container } = renderLog([CLOSED, { ...CLOSED, id: 'day-0', workDate: '2026-11-29' }])

      const today = screen.getByRole('row', { name: /Today/ })
      expect(today).toHaveAttribute('data-highlighted', 'true')
      expect(screen.getByRole('row', { name: /Nov 29/ })).not.toHaveAttribute('data-highlighted')
      expect(await axe(container)).toHaveNoViolations()
    })
  })
})
