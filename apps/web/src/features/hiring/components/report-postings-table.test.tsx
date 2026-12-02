import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@/test/render'
import type { ReportPostingRow } from '../schema'
import { ReportPostingsTable } from './report-postings-table'

vi.mock('next/navigation', () => ({
  usePathname: () => '/hiring/reports',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}))

const ROW = {
  id: 'post-1',
  title: 'Marketing specialist',
  applications: 9,
  active: 2,
  hired: 0,
  rejected: 7,
  withdrawn: 0,
  medianDaysToHire: undefined,
} as ReportPostingRow

describe('ReportPostingsTable', () => {
  it('sums each posting up in two lines for the phone card', () => {
    render(
      <ReportPostingsTable
        rows={[ROW, { ...ROW, id: 'post-2', title: 'Nurse', hired: 1, medianDaysToHire: 16 }]}
      />,
    )

    const first = screen.getByRole('row', { name: /Marketing specialist/ })
    expect(within(first).getByText('9 applied · 2 in progress · 0 hired')).toBeInTheDocument()
    expect(within(first).getByText('7 rejected · 0 withdrew · No hires yet')).toBeInTheDocument()
    const second = screen.getByRole('row', { name: /Nurse/ })
    expect(within(second).getByText(/16 days to hire$/)).toBeInTheDocument()
  })
})
