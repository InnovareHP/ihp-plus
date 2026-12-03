'use client'

import { Button, Card, Group, Stack, Text } from '@mantine/core'
import { DIGEST_TOPIC_LABELS, type IssueRow } from '../schema'
import { DigestStatusBadge } from './digest-status-badge'
import classes from './issue-list.module.css'
import { formatSendOn } from '../utils/format-date'

export interface IssueListProps {
  issues: readonly IssueRow[]
  selectedId: string
  onSelect: (issueId: string) => void
}

function deliveredLabel(issue: IssueRow) {
  if (issue.status !== 'sent' && issue.deliveries.length === 0) return ''
  const sent = issue.deliveries.filter((delivery) => delivery.status === 'sent').length
  return `${sent} of ${issue.deliveries.length} delivered`
}

/** Newest first; a list of cards so it reads the same at 320px as on a desktop. */
export function IssueList({ issues, selectedId, onSelect }: IssueListProps) {
  return (
    <Stack component="ul" gap="xs" p={0} m={0} style={{ listStyle: 'none' }} aria-label="Issues">
      {issues.map((issue) => {
        const selected = issue.id === selectedId
        const delivered = deliveredLabel(issue)
        return (
          <li key={issue.id}>
            <Card
              withBorder
              padding="sm"
              className={classes.card}
              bg={selected ? 'var(--mantine-primary-color-light)' : undefined}
            >
              <Group justify="space-between" wrap="nowrap" align="flex-start" gap="sm">
                <Stack gap={2} miw={0}>
                  <Text fw={600} fz={{ base: 'md', sm: 'sm' }} lineClamp={2}>
                    {issue.title || 'Draft could not be written'}
                  </Text>
                  <Text size="sm" c="dimmed">
                    {DIGEST_TOPIC_LABELS[issue.topic]} · {formatSendOn(issue.sendOn)}
                    {delivered ? ` · ${delivered}` : ''}
                  </Text>
                </Stack>
                <Stack gap="xs" align="flex-end" style={{ flexShrink: 0 }}>
                  <DigestStatusBadge status={issue.status} />
                  <Button
                    variant={selected ? 'light' : 'default'}
                    size="sm"
                    className={classes.open}
                    onClick={() => onSelect(issue.id)}
                    aria-pressed={selected}
                    aria-label={`Open ${issue.title || 'failed draft'} for ${formatSendOn(issue.sendOn)}`}
                  >
                    Open
                  </Button>
                </Stack>
              </Group>
            </Card>
          </li>
        )
      })}
    </Stack>
  )
}
