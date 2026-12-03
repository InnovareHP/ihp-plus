import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@/test/render'
import { formatStatementDate } from '../utils/billing-statement'
import { SummaryTasks } from './summary-tasks'

vi.mock('next/navigation', () => ({
  usePathname: () => '/attendance',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: vi.fn() }),
}))

describe('SummaryTasks', () => {
  it('puts the day under the task on the phone card, with its status beside it', () => {
    render(
      <SummaryTasks
        title="Tasks"
        tasks={[{ id: 't-1', name: 'Call the vendor', dueDate: '2026-09-22', isDone: true }]}
      />,
    )

    const row = screen.getByRole('row', { name: /Call the vendor/ })
    // Once in the desktop column and once in the phone summary.
    expect(within(row).getAllByText(formatStatementDate('2026-09-22'))).toHaveLength(2)
    expect(within(row).getByText('Done')).toBeInTheDocument()
  })
})
