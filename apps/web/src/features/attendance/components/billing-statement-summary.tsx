import { Text } from '@mantine/core'
import type { BillingStatementRow } from '../schema'
import { formatStatementRange } from '../utils/billing-statement'

const hours = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

/** A phone card's one line under the invoice: the period it bills and the hours in it. */
export function BillingStatementSummary({ statement }: { statement: BillingStatementRow }) {
  return (
    <Text size="sm" c="dimmed">
      {formatStatementRange(statement.periodStart, statement.periodEnd)} ·{' '}
      {hours.format(statement.hoursWorked)} hours
    </Text>
  )
}
