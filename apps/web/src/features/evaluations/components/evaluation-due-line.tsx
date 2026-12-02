import { Text } from '@mantine/core'
import { isOverdue, type EvaluationRow } from '../schema'

const dateOnly = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

/** The due date as one dimmed line for a phone card, with "Overdue" in red words, not colour alone. */
export function EvaluationDueLine({ row }: { row: EvaluationRow }) {
  if (!row.dueAt) {
    return (
      <Text size="sm" c="dimmed">
        No due date
      </Text>
    )
  }
  return (
    <Text size="sm" c="dimmed">
      Due {dateOnly.format(new Date(row.dueAt))}
      {isOverdue(row) ? (
        <>
          {' · '}
          <Text span inherit c="red" fw={600}>
            Overdue
          </Text>
        </>
      ) : null}
    </Text>
  )
}
