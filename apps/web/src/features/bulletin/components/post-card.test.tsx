import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, within } from '@/test/render'
import type { BulletinPostRow } from '../schema'
import { PostCard, type PostCardProps } from './post-card'

const POST: BulletinPostRow = {
  id: 'post-1',
  kind: 'post',
  requiresAck: false,
  acknowledgedByMe: false,
  ackCount: 0,
  ackAudience: 0,
  authorId: 'user-2',
  authorName: 'Grace Hopper',
  body: 'Cake in the kitchen.',
  pinnedAt: undefined,
  editedAt: undefined,
  createdAt: '2026-09-24T09:00:00.000Z',
  commentCount: 2,
  reactions: [
    { emoji: '🎉', count: 3, reactedByMe: true },
    { emoji: '👍', count: 1, reactedByMe: false },
  ],
  images: [],
}

const PHOTOS = [
  { id: 'img-1', url: '/photo-1.jpg' },
  { id: 'img-2', url: '/photo-2.jpg' },
  { id: 'img-3', url: '/photo-3.jpg' },
]

function renderCard(overrides: Partial<PostCardProps> = {}) {
  const props: PostCardProps = {
    post: POST,
    viewerId: 'user-1',
    canModerate: false,
    onReact: vi.fn(),
    onEdit: vi.fn(),
    onPin: vi.fn(),
    onDelete: vi.fn(),
    onAcknowledge: vi.fn(),
    onRequireAck: vi.fn(),
    thread: (variant) => <p>Thread shown {variant}</p>,
    ...overrides,
  }
  // A card is a list item, so it renders inside the feed list it lives in.
  return {
    props,
    ...render(
      <ul>
        <PostCard {...props} />
      </ul>,
    ),
  }
}

// The shared setup answers every media query with false, which is a desktop screen.
function onPhone() {
  vi.mocked(window.matchMedia).mockImplementation((query: string) => ({
    matches: query === '(max-width: 48em)',
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

const desktop = vi.mocked(window.matchMedia).getMockImplementation()

afterEach(() => {
  if (desktop) vi.mocked(window.matchMedia).mockImplementation(desktop)
})

describe('PostCard action row', () => {
  it('puts the reactions and the replies control in one row', async () => {
    const user = userEvent.setup()
    const { props, container } = renderCard()

    const reactions = screen.getByRole('group', { name: 'Reactions' })
    const replies = screen.getByRole('button', { name: '2 replies' })
    expect(reactions.parentElement?.parentElement).toBe(replies.parentElement)
    expect(within(reactions).getAllByRole('button')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Add a reaction' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Celebrate: 3, including you' }))
    expect(props.onReact).toHaveBeenCalledWith(POST, '🎉')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('opens the replies inline on a larger screen', async () => {
    const user = userEvent.setup()
    renderCard()

    await user.click(screen.getByRole('button', { name: '2 replies' }))

    expect(screen.getByText('Thread shown inline')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hide replies' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })
})

describe('PostCard replies on a phone', () => {
  it('opens the thread in a bottom sheet with a labelled close button', async () => {
    onPhone()
    const user = userEvent.setup()
    const { container } = renderCard()

    const toggle = screen.getByRole('button', { name: '2 replies' })
    expect(toggle).toHaveAttribute('aria-haspopup', 'dialog')
    await user.click(toggle)

    const sheet = await screen.findByRole('dialog', { name: "Replies to Grace Hopper's post" })
    expect(within(sheet).getByText('Thread shown sheet')).toBeInTheDocument()
    expect(screen.queryByText('Thread shown inline')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()

    await user.click(within(sheet).getByRole('button', { name: 'Close replies' }))
    expect(screen.queryByText('Thread shown sheet')).not.toBeInTheDocument()
  })
})

describe('PostCard photos', () => {
  it('lays two or more photos out as a strip with a counter that follows focus', async () => {
    const user = userEvent.setup()
    const { container } = renderCard({ post: { ...POST, images: PHOTOS } })

    const strip = screen.getByRole('group', { name: "Photos from Grace Hopper's post" })
    expect(within(strip).getByText('1 / 3')).toBeInTheDocument()
    const photos = within(strip).getAllByRole('button')
    expect(photos).toHaveLength(3)
    expect(within(strip).getByAltText("Photo 2 of 3 from Grace Hopper's post")).toBeInTheDocument()

    await user.tab()
    await user.tab()
    expect(photos[1]).toHaveFocus()
    expect(within(strip).getByText('2 / 3')).toBeInTheDocument()

    await user.keyboard('{Enter}')
    expect(await screen.findByRole('dialog', { name: 'Photo 2 of 3' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('keeps a single photo out of the strip', () => {
    renderCard({ post: { ...POST, images: PHOTOS.slice(0, 1) } })

    expect(screen.queryByRole('group', { name: /^Photos from/ })).not.toBeInTheDocument()
    expect(screen.getByAltText("Photo 1 of 1 from Grace Hopper's post")).toBeInTheDocument()
  })
})

describe('PostCard read confirmation', () => {
  it('asks for confirmation with a filled button and confirms on click', async () => {
    const user = userEvent.setup()
    const { props, container } = renderCard({ post: { ...POST, requiresAck: true } })

    const confirm = screen.getByRole('button', { name: 'Confirm I’ve read this' })
    expect(confirm).toHaveAttribute('data-variant', 'filled')
    await user.click(confirm)

    expect(props.onAcknowledge).toHaveBeenCalledWith(expect.objectContaining({ id: POST.id }))
    expect(await axe(container)).toHaveNoViolations()
  })

  it('does not ask the author to confirm their own post', () => {
    renderCard({ post: { ...POST, requiresAck: true }, viewerId: 'user-2' })

    expect(screen.queryByRole('button', { name: 'Confirm I’ve read this' })).not.toBeInTheDocument()
    expect(
      screen.getByText('You asked everyone to confirm they have read this.'),
    ).toBeInTheDocument()
  })
})
