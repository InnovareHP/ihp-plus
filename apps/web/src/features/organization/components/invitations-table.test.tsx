import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, within } from '@/test/render'
import type { InvitationRow } from '../schema'
import { InvitationsTable } from './invitations-table'

const actions = vi.hoisted(() => ({
  listInvitations: vi.fn(),
  cancelInvitation: vi.fn(),
  inviteMember: vi.fn(),
  resendInvitation: vi.fn(),
}))

vi.mock('../actions', () => actions)
vi.mock('next/navigation', () => ({
  usePathname: () => '/organization',
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}))

const ROW: InvitationRow = {
  id: 'inv-1',
  email: 'ada@example.com',
  role: 'member',
  teamName: 'Care Management',
  status: 'pending',
  expiresAt: '2026-10-01T12:00:00.000Z',
  expired: false,
  invitedBy: 'Grace Hopper',
}

beforeEach(() => {
  actions.listInvitations.mockResolvedValue({
    ok: true,
    data: [
      ROW,
      { ...ROW, id: 'inv-2', email: 'bo@example.com', teamName: undefined, expired: true },
    ],
  })
})

describe('InvitationsTable', () => {
  it('sums each invitation up in one line for the phone card', async () => {
    const { container } = render(<InvitationsTable />)

    const open = await screen.findByRole('row', { name: /ada@example.com/ })
    expect(within(open).getByText(/^Care Management ·/)).toBeInTheDocument()
    expect(within(open).getByText(/^Expires /)).toBeInTheDocument()
    const lapsed = screen.getByRole('row', { name: /bo@example.com/ })
    expect(within(lapsed).getByText(/^No department ·/)).toBeInTheDocument()
    expect(within(lapsed).getByText(/^Expired /)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
