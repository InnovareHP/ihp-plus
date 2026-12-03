'use client'

import {
  ActionIcon,
  Button,
  Drawer,
  Group,
  Indicator,
  Menu,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core'
import { useDisclosure, useMediaQuery } from '@mantine/hooks'
import { IconBell } from '@tabler/icons-react'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { routes } from '@/lib/routes'
import { isSameDay } from '@/lib/relative-time'
import touch from '@/components/touch-target.module.css'
import {
  mentionFeedOf,
  useMarkAllMentionsRead,
  useMarkMentionRead,
  useMentions,
} from '../hooks/use-mentions'
import type { TaskMentionRow } from '../schema'
import { MentionCard } from './mention-card'
import classes from './mentions-menu.module.css'

function taskHref(mention: TaskMentionRow) {
  return `${routes.tasks}?project=${mention.projectId}&task=${mention.taskId}`
}

/** Today's mentions first, then the rest, so an old one never reads as new. */
function sectionsOf(mentions: readonly TaskMentionRow[]) {
  const today = mentions.filter((mention) => isSameDay(mention.createdAt))
  const earlier = mentions.filter((mention) => !isSameDay(mention.createdAt))
  return [
    { label: 'Today', rows: today },
    { label: 'Earlier', rows: earlier },
  ].filter((section) => section.rows.length > 0)
}

function EmptyFeed() {
  return (
    <Stack align="center" gap="xs" px="md" py="lg" ta="center">
      <ThemeIcon variant="light" size={44} radius="xl" aria-hidden>
        <IconBell size={22} />
      </ThemeIcon>
      <Text size="sm" fw={600}>
        No notifications yet
      </Text>
      <Text size="sm" c="dimmed">
        Nobody has named you on a task yet.
      </Text>
    </Stack>
  )
}

/** The header's bell: what somebody asked the viewer, and the way back to where they asked it. */
export function MentionsMenu() {
  const feed = mentionFeedOf(useMentions(true).data)
  const markRead = useMarkMentionRead()
  const markAll = useMarkAllMentionsRead()
  // A phone gets a full-width panel from the top; a floating box there was cramped and hard to scroll.
  const isPhone = useMediaQuery('(max-width: 48em)')
  const [panelOpened, panel] = useDisclosure(false)

  const label =
    feed.unreadCount > 0 ? `Mentions, ${feed.unreadCount} unread` : 'Mentions, nothing unread'
  const sections = sectionsOf(feed.mentions)

  function opened(mention: TaskMentionRow) {
    if (!mention.isRead) markRead.mutate({ commentId: mention.commentId, read: true })
  }

  const markAllButton =
    feed.unreadCount > 0 ? (
      <Button
        size="compact-sm"
        variant="subtle"
        onClick={() => markAll.mutate()}
        disabled={markAll.isPending}
      >
        Mark all read
      </Button>
    ) : null

  const bell = (props: { onClick?: () => void; expanded?: boolean }) => (
    // The count sits inside the button: on the wrapper, its aria-expanded lands on a div.
    <ActionIcon
      variant="subtle"
      color="gray"
      size="lg"
      className={touch.target}
      aria-label={label}
      onClick={props.onClick}
      aria-expanded={props.expanded}
    >
      {/* A quiet brand dot says something is new; the count lives in the name and the list. */}
      <Indicator disabled={feed.unreadCount === 0} size={8} color="brand" withBorder offset={2}>
        <IconBell size={18} aria-hidden />
      </Indicator>
    </ActionIcon>
  )

  const sectionHeading = (text: string): ReactNode => (
    <Text size="xs" fw={600} c="dimmed" tt="uppercase" className={classes.heading}>
      {text}
    </Text>
  )

  if (isPhone) {
    return (
      <>
        {bell({ onClick: panel.open, expanded: panelOpened })}
        <Drawer
          opened={panelOpened}
          onClose={panel.close}
          position="top"
          size="100%"
          title={
            <Group gap="sm" justify="space-between" wrap="nowrap">
              <Text fw={600}>Notifications</Text>
              {markAllButton}
            </Group>
          }
          closeButtonProps={{ 'aria-label': 'Close notifications', size: 'lg' }}
          styles={{
            title: { flex: 1, marginRight: 'var(--mantine-spacing-sm)' },
          }}
        >
          {sections.length === 0 ? (
            <EmptyFeed />
          ) : (
            <Stack gap={4}>
              {sections.map((section) => (
                <Stack key={section.label} gap={4} component="section" aria-label={section.label}>
                  {sectionHeading(section.label)}
                  {section.rows.map((mention) => (
                    <Link
                      key={mention.commentId}
                      href={taskHref(mention)}
                      className={[classes.item, classes.link].join(' ')}
                      data-unread={!mention.isRead || undefined}
                      onClick={() => {
                        opened(mention)
                        panel.close()
                      }}
                    >
                      <MentionCard mention={mention} />
                    </Link>
                  ))}
                </Stack>
              ))}
            </Stack>
          )}
        </Drawer>
      </>
    )
  }

  return (
    <Menu position="bottom-end" withinPortal shadow="md" width={380}>
      <Menu.Target>{bell({})}</Menu.Target>

      <Menu.Dropdown mah="70vh" style={{ overflowY: 'auto' }}>
        <Group justify="space-between" px="sm" py={6} wrap="nowrap">
          <Text size="sm" fw={600}>
            Notifications
          </Text>
          {markAllButton}
        </Group>

        {sections.length === 0 ? (
          <EmptyFeed />
        ) : (
          sections.map((section) => (
            <Fragment key={section.label}>
              <Menu.Label>{section.label}</Menu.Label>
              {section.rows.map((mention) => (
                <Menu.Item
                  key={mention.commentId}
                  component={Link}
                  href={taskHref(mention)}
                  onClick={() => opened(mention)}
                  className={classes.item}
                  data-unread={!mention.isRead || undefined}
                >
                  <MentionCard mention={mention} />
                </Menu.Item>
              ))}
            </Fragment>
          ))
        )}
      </Menu.Dropdown>
    </Menu>
  )
}
