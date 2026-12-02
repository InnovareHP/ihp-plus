import type { BulletinFeed, BulletinPostRow, ReactionSummaryRow } from '../schema'
import { BULLETIN_MAX_POSTS, BULLETIN_PAGE_SIZE, BULLETIN_REACTIONS } from '../schema'

// The server's order, repeated on the client so an optimistic pin lands where the refetch will.
export function sortFeed(posts: readonly BulletinPostRow[]): BulletinPostRow[] {
  return [...posts].sort((a, b) => {
    if (a.pinnedAt && b.pinnedAt) return b.pinnedAt.localeCompare(a.pinnedAt)
    if (a.pinnedAt) return -1
    if (b.pinnedAt) return 1
    return b.createdAt.localeCompare(a.createdAt)
  })
}

export function patchPost(
  feed: BulletinFeed,
  postId: string,
  patch: (post: BulletinPostRow) => BulletinPostRow,
): BulletinFeed {
  return { ...feed, posts: feed.posts.map((post) => (post.id === postId ? patch(post) : post)) }
}

// Flips the viewer's own reaction; the palette order keeps the chip row from reshuffling.
export function toggleReactionIn(
  reactions: readonly ReactionSummaryRow[],
  emoji: string,
): ReactionSummaryRow[] {
  const current = reactions.find((reaction) => reaction.emoji === emoji)
  const others = reactions.filter((reaction) => reaction.emoji !== emoji)

  const next: ReactionSummaryRow | undefined = !current
    ? { emoji, count: 1, reactedByMe: true }
    : current.reactedByMe
      ? current.count > 1
        ? { emoji, count: current.count - 1, reactedByMe: false }
        : undefined
      : { emoji, count: current.count + 1, reactedByMe: true }

  const merged = next ? [...others, next] : others
  const order = BULLETIN_REACTIONS as readonly string[]
  return merged.sort((a, b) => order.indexOf(a.emoji) - order.indexOf(b.emoji))
}

/**
 * Where "new since your last visit" goes in a newest-first list: before the first post the
 * viewer could already have seen. Undefined when every post is new or none is.
 */
export function newSinceIndex(
  posts: readonly { createdAt: string }[],
  seenBefore: string | undefined,
): number | undefined {
  if (!seenBefore) return undefined
  const index = posts.findIndex((post) => post.createdAt <= seenBefore)
  return index > 0 ? index : undefined
}

/**
 * A pinned post folds to one line once the viewer has seen it as it stands: posted, pinned and last
 * edited before their previous visit. A post still waiting for their confirmation never folds.
 */
export function isPinnedPostSeen(
  post: {
    createdAt: string
    pinnedAt: string | undefined
    editedAt: string | undefined
    requiresAck: boolean
    acknowledgedByMe: boolean
  },
  seenBefore: string | undefined,
): boolean {
  if (!seenBefore) return false
  if (post.requiresAck && !post.acknowledgedByMe) return false
  const latest = [post.createdAt, post.pinnedAt, post.editedAt]
    .filter((at): at is string => Boolean(at))
    .reduce((a, b) => (a > b ? a : b))
  return latest <= seenBefore
}

// ?show= is hand-editable, so anything odd falls back to one page and nothing exceeds the cap.
export function feedLimitFromParam(value: string | null): number {
  const parsed = Number.parseInt(value ?? '', 10)
  if (!Number.isFinite(parsed) || parsed < BULLETIN_PAGE_SIZE) return BULLETIN_PAGE_SIZE
  return Math.min(parsed, BULLETIN_MAX_POSTS)
}
