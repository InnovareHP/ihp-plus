'use client'

import { Button, Group, Paper, Text } from '@mantine/core'
import { IconChecks, IconCircleCheck } from '@tabler/icons-react'
import classes from './post-actions.module.css'

export interface AckBarProps {
  acknowledgedByMe: boolean
  ackCount: number
  ackAudience: number
  /** The author is not asked to confirm their own post. */
  isAuthor: boolean
  canModerate: boolean
  disabled?: boolean
  onAcknowledge: () => void
  onShowStatus: () => void
}

export function AckBar({
  acknowledgedByMe,
  ackCount,
  ackAudience,
  isAuthor,
  canModerate,
  disabled,
  onAcknowledge,
  onShowStatus,
}: AckBarProps) {
  return (
    <Paper radius="md" p="sm" bg="var(--mantine-primary-color-light)">
      <Group justify="space-between" gap="sm" wrap="wrap">
        {isAuthor ? (
          <Text fz={{ base: 'md', sm: 'sm' }}>
            You asked everyone to confirm they have read this.
          </Text>
        ) : acknowledgedByMe ? (
          <Group gap={6} wrap="nowrap">
            <IconCircleCheck size={18} aria-hidden />
            <Text fz={{ base: 'md', sm: 'sm' }} fw={500}>
              You confirmed you read this.
            </Text>
          </Group>
        ) : (
          <div className={classes.ackPrompt}>
            <Text fz={{ base: 'md', sm: 'sm' }}>Please confirm you have read this.</Text>
            {/* The one thing this post asks of the reader, so it is the boldest control on it. */}
            <Button
              variant="filled"
              size="md"
              fw={700}
              className={classes.confirm}
              leftSection={<IconChecks size={18} aria-hidden />}
              disabled={disabled}
              onClick={onAcknowledge}
            >
              Confirm I’ve read this
            </Button>
          </div>
        )}

        {canModerate ? (
          <Button
            variant="subtle"
            size="compact-sm"
            className={classes.touch}
            disabled={disabled}
            onClick={onShowStatus}
          >
            {ackCount} of {ackAudience} confirmed
          </Button>
        ) : null}
      </Group>
    </Paper>
  )
}
