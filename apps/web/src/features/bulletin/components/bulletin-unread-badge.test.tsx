import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen } from '@/test/render'
import { BulletinUnreadBadge } from './bulletin-unread-badge'

const rpc = vi.hoisted(() => ({ getUnreadCount: vi.fn() }))

vi.mock('../rpc', () => rpc)

beforeEach(() => vi.clearAllMocks())

describe('BulletinUnreadBadge', () => {
  it('names the count for a screen reader', async () => {
    rpc.getUnreadCount.mockResolvedValue({ count: 3, awaitingAck: 0 })
    render(<BulletinUnreadBadge />)

    expect(await screen.findByText('3')).toBeInTheDocument()
    expect(screen.getByText('new')).toBeInTheDocument()
  })

  it('caps a long wait at 9+', async () => {
    rpc.getUnreadCount.mockResolvedValue({ count: 42, awaitingAck: 0 })
    render(<BulletinUnreadBadge />)

    expect(await screen.findByText('9+')).toBeInTheDocument()
  })

  it('shows the posts waiting for confirmation instead of the new count', async () => {
    rpc.getUnreadCount.mockResolvedValue({ count: 5, awaitingAck: 3 })
    const { container } = render(<BulletinUnreadBadge />)

    const badge = await screen.findByText('3')
    expect(badge.closest('.mantine-Badge-root')).toHaveTextContent(
      '3 posts waiting for your confirmation',
    )
    expect(screen.queryByText('5')).not.toBeInTheDocument()
    expect(screen.queryByText('new')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('names a single waiting post in the singular', async () => {
    rpc.getUnreadCount.mockResolvedValue({ count: 0, awaitingAck: 1 })
    render(<BulletinUnreadBadge />)

    expect(await screen.findByText(/post waiting for your confirmation/)).toBeInTheDocument()
  })

  it('shows nothing when there is nothing new', async () => {
    rpc.getUnreadCount.mockResolvedValue({ count: 0, awaitingAck: 0 })
    render(<BulletinUnreadBadge />)
    await vi.waitFor(() => expect(rpc.getUnreadCount).toHaveBeenCalled())

    expect(screen.queryByText('new')).not.toBeInTheDocument()
  })

  it('shows nothing when the count cannot be read', async () => {
    rpc.getUnreadCount.mockRejectedValue(new Error('offline'))
    render(<BulletinUnreadBadge />)
    await vi.waitFor(() => expect(rpc.getUnreadCount).toHaveBeenCalled())

    expect(screen.queryByText('new')).not.toBeInTheDocument()
  })
})
