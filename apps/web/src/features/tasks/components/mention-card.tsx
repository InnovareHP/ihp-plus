import { Avatar, Box, Group, Stack, Text, Tooltip, VisuallyHidden } from '@mantine/core'
import { absoluteMoment, shortAgo } from '@/lib/relative-time'
import type { TaskMentionRow } from '../schema'
import classes from './mentions-menu.module.css'

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

/** One mention: who, where and what they said, with the time tucked in the corner. */
export function MentionCard({ mention }: { mention: TaskMentionRow }) {
  return (
    <Group gap="sm" wrap="nowrap" align="flex-start" w="100%">
      <Box className={classes.dot} data-unread={!mention.isRead || undefined} aria-hidden />
      <Avatar size={36} radius="xl" color="brand" aria-hidden>
        {initialsOf(mention.authorName)}
      </Avatar>
      <Stack gap={2} miw={0} flex={1}>
        <Group gap="xs" wrap="nowrap" justify="space-between" align="flex-start">
          <Text size="sm" lh={1.35} miw={0}>
            <Text span fw={600} inherit>
              {mention.authorName}
            </Text>{' '}
            mentioned you
            {/* The dot alone would say nothing to a screen reader. */}
            {mention.isRead ? null : <VisuallyHidden>, new</VisuallyHidden>}
          </Text>
          <Tooltip
            label={absoluteMoment(mention.createdAt)}
            withinPortal
            events={{ hover: true, focus: false, touch: true }}
          >
            <Text size="xs" c="dimmed" flex="none" component="span">
              <span aria-hidden>{shortAgo(mention.createdAt)}</span>
              <VisuallyHidden>{absoluteMoment(mention.createdAt)}</VisuallyHidden>
            </Text>
          </Tooltip>
        </Group>
        <Text size="xs" c="dimmed" lineClamp={1}>
          #{mention.taskNumber} {mention.taskName}
        </Text>
        <Text size="sm" lineClamp={2}>
          {mention.excerpt}
        </Text>
      </Stack>
    </Group>
  )
}
