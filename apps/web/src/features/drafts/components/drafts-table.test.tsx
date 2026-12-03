import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, within } from '@/test/render'
import { DraftsTable } from './drafts-table'

const actions = vi.hoisted(() => ({
  listDrafts: vi.fn(),
  createDraft: vi.fn(),
  getDraft: vi.fn(),
  sendDraftMessage: vi.fn(),
  undoDraftChange: vi.fn(),
}))

vi.mock('../actions', () => actions)
vi.mock('next/navigation', () => ({
  usePathname: () => '/drafts',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), prefetch: vi.fn() }),
}))

describe('DraftsTable', () => {
  it('says when each draft was last edited under its title on the phone card', async () => {
    actions.listDrafts.mockResolvedValue({
      ok: true,
      data: [
        { id: 'd-1', kind: 'contract', title: 'Acme contract', updatedAt: '2026-09-22T10:00:00Z' },
      ],
    })
    const { container } = render(<DraftsTable />)

    const row = await screen.findByRole('row', { name: /Acme contract/ })
    expect(within(row).getByText(/^Edited /)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
