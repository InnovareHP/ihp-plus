import { Group, Text, ThemeIcon, UnstyledButton } from '@mantine/core'
import { IconChevronDown, IconPin } from '@tabler/icons-react'
import { relativeTo } from '@/lib/relative-time'
import { CELEBRATION_LABELS, type BulletinPostRow } from '../schema'
import classes from './pinned-post-strip.module.css'

export interface PinnedPostStripProps {
  post: BulletinPostRow
  viewerId: string
  onOpen: (post: BulletinPostRow) => void
}

function headlineOf(post: BulletinPostRow) {
  const first = post.body.split('\n').find((line) => line.trim().length > 0)
  if (first) return first.trim()
  return post.kind === 'post' ? 'Photo post' : CELEBRATION_LABELS[post.kind]
}

/** A pinned post already read, folded to its first line so it stops filling the top of the board. */
export function PinnedPostStrip({ post, viewerId, onOpen }: PinnedPostStripProps) {
  const author = post.authorId === viewerId ? 'You' : post.authorName

  return (
    <li>
      <UnstyledButton className={classes.strip} aria-expanded={false} onClick={() => onOpen(post)}>
        <ThemeIcon size={32} radius="xl" variant="light" aria-hidden>
          <IconPin size={16} />
        </ThemeIcon>
        <div className={classes.text}>
          <Text fw={600} size="sm" truncate>
            {headlineOf(post)}
          </Text>
          {/* A one-line summary takes the short hint; the full date is on the post once opened. */}
          <Text size="xs" c="dimmed" truncate>
            {author} · {relativeTo(post.createdAt)}
          </Text>
        </div>
        <Group flex="none" aria-hidden>
          <IconChevronDown size={18} />
        </Group>
      </UnstyledButton>
    </li>
  )
}
