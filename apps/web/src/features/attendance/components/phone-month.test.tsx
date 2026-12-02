import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor } from '@/test/render'
import { PhoneMonth } from './phone-month'

const nav = vi.hoisted(() => ({ search: '', replace: vi.fn() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: nav.replace }),
  usePathname: () => '/attendance/calendar',
  useSearchParams: () => new URLSearchParams(nav.search),
}))

function renderMonth() {
  return render(
    <PhoneMonth
      month="2026-12"
      today="2026-12-03"
      listDates={['2026-12-03', '2026-12-25']}
      renderDay={(date) => <span>Details for {date}</span>}
      marksOf={(date) => (date === '2026-12-25' ? [{ color: 'grape', label: 'holiday' }] : [])}
      empty="Nothing on this month."
    />,
  )
}

beforeEach(() => {
  nav.search = ''
  nav.replace.mockClear()
})

describe('PhoneMonth', () => {
  it('lists the notable days first and puts the month view in the URL', async () => {
    renderMonth()

    expect(screen.getByText('Details for 2026-12-25')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()

    await userEvent.setup().click(screen.getByRole('radio', { name: 'Month' }))

    await waitFor(() =>
      expect(nav.replace).toHaveBeenCalledWith('/attendance/calendar?calendarView=month', {
        scroll: false,
      }),
    )
  })

  it('shows the whole month and opens the day that is tapped', async () => {
    nav.search = 'calendarView=month'
    const { container } = renderMonth()

    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Thursday, December 3, today' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByText('Details for 2026-12-03')).toBeInTheDocument()

    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Friday, December 25, holiday' }))

    expect(screen.getByText('Details for 2026-12-25')).toBeInTheDocument()
    expect(screen.queryByText('Details for 2026-12-03')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
