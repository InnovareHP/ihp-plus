import { Anchor, Group, Paper, Stack, Text } from '@mantine/core'
import { IconAlertTriangle, IconCircleCheck } from '@tabler/icons-react'
import { Fragment, type ReactNode } from 'react'
import type { StepProblem } from '../utils/step-summary'

// More names than this turn a glance into reading; the table holds the rest.
const NAMED_PROBLEMS = 3

export interface ChecklistStepProps {
  label: string
  /** When the check ran, beside the label. */
  meta?: string | undefined
  value: string
  done: boolean
  problems: readonly StepProblem[]
  onOpen: (websiteId: string) => void
  action?: ReactNode
}

/** One check as a two-line tile: label, time and button on top, the result under them. */
export function ChecklistStep({
  label,
  meta,
  value,
  done,
  problems,
  onOpen,
  action,
}: ChecklistStepProps) {
  const named = problems.slice(0, NAMED_PROBLEMS)
  const more = problems.length - named.length
  return (
    // A soft fill instead of a border, so the tiles do not stack box lines inside the section.
    <Paper radius="md" p="sm" h="100%" bg="var(--mantine-color-default-hover)">
      <Stack gap={4}>
        <Group justify="space-between" wrap="nowrap" gap="sm" mih={36}>
          <Group gap={6} wrap="nowrap" miw={0}>
            <Text size="sm" c="dimmed">
              <Text span size="sm" fw={600}>
                {label}
              </Text>
              {meta ? ` · ${meta}` : ''}
            </Text>
            {done && problems.length === 0 ? (
              <IconCircleCheck size={16} color="var(--mantine-color-teal-text)" aria-hidden />
            ) : null}
          </Group>
          {action}
        </Group>
        <Text size="lg" fw={700} lh={1.2}>
          {value}
        </Text>
        {named.length > 0 ? (
          <Group gap={6} wrap="nowrap" align="flex-start" mt={4}>
            <IconAlertTriangle
              size={16}
              color="var(--mantine-color-red-text)"
              aria-hidden
              style={{ flexShrink: 0, marginTop: 3 }}
            />
            <Text size="sm">
              <Text span size="sm" fw={600}>
                Needs a look:
              </Text>{' '}
              {named.map((problem, index) => (
                <Fragment key={problem.id}>
                  {index > 0 ? ', ' : ''}
                  <Anchor
                    component="button"
                    type="button"
                    size="sm"
                    // Brand link blue drops under 4.5:1 on the tile's dark fill, so the name keeps body colour.
                    c="var(--mantine-color-text)"
                    underline="always"
                    onClick={() => onOpen(problem.id)}
                  >
                    {problem.name}
                  </Anchor>
                </Fragment>
              ))}
              {more > 0 ? ` and ${more} more` : ''}
            </Text>
          </Group>
        ) : null}
      </Stack>
    </Paper>
  )
}
