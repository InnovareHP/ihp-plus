'use client'

import { Badge, VisuallyHidden } from '@mantine/core'
import { IconChecks } from '@tabler/icons-react'
import { useBulletinUnread } from '../hooks/use-bulletin-unread'

function capped(count: number) {
  return count > 9 ? '9+' : String(count)
}

// A failed or pending count shows nothing: a badge is a nudge, never a blocker.
export function BulletinUnreadBadge() {
  const unread = useBulletinUnread()
  const awaiting = unread.data?.awaitingAck ?? 0
  const count = unread.data?.count ?? 0

  // One badge: a post waiting for the viewer's confirmation outranks one that is merely new.
  if (awaiting > 0) {
    return (
      <Badge
        size="sm"
        variant="filled"
        color="orange"
        leftSection={<IconChecks size={12} aria-hidden />}
      >
        {capped(awaiting)}
        <VisuallyHidden>
          {awaiting === 1 ? ' post waiting' : ' posts waiting'} for your confirmation
        </VisuallyHidden>
      </Badge>
    )
  }

  if (count === 0) return null

  return (
    <Badge size="sm" circle={count < 10} variant="filled">
      {capped(count)}
      <VisuallyHidden> new</VisuallyHidden>
    </Badge>
  )
}
