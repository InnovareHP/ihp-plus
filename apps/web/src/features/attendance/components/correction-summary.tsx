import { Stack, Text } from '@mantine/core'
import type { AttendanceCorrectionRow } from '../schema'
import { askedForOf } from '../utils/correction'

/** A phone card's one glance at a request: the hours asked for and any answer an admin gave. */
export function CorrectionSummary({ correction }: { correction: AttendanceCorrectionRow }) {
  return (
    <Stack gap={2}>
      <Text size="sm">{askedForOf(correction)}</Text>
      {correction.decisionNote ? (
        <Text size="xs" c="dimmed">
          {correction.decidedBy ? `${correction.decidedBy}: ` : ''}
          {correction.decisionNote}
        </Text>
      ) : null}
    </Stack>
  )
}
