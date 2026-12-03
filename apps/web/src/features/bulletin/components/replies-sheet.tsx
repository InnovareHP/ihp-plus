'use client'

import { Drawer } from '@mantine/core'
import type { ReactNode } from 'react'
import classes from './post-actions.module.css'

export interface RepliesSheetProps {
  opened: boolean
  onClose: () => void
  /** Whose post the replies answer, so the sheet's title says which conversation this is. */
  authorName: string
  children: ReactNode
}

/** A post's replies as a bottom sheet on a phone, where an inline thread would push the feed away. */
export function RepliesSheet({ opened, onClose, authorName, children }: RepliesSheetProps) {
  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="bottom"
      size="85dvh"
      title={authorName === 'You' ? 'Replies to your post' : `Replies to ${authorName}'s post`}
      closeButtonProps={{ 'aria-label': 'Close replies', className: classes.touch }}
      classNames={{ content: classes.sheet, body: classes.sheetBody }}
      styles={{ title: { fontSize: 'var(--mantine-font-size-lg)', fontWeight: 700 } }}
    >
      {children}
    </Drawer>
  )
}
