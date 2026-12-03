'use client'

import { ActionIcon, Group, Table, Text, Tooltip } from '@mantine/core'
import { IconPencil } from '@tabler/icons-react'
import type { FormAllowance, LeaveBalance, PersonBalances } from '../schema'
import touch from '@/components/touch-target.module.css'
import { BalanceCell } from './balance-cell'
import classes from './team-leave-table.module.css'

export interface TeamLeaveTableProps {
  forms: readonly FormAllowance[]
  people: readonly PersonBalances[]
  onEdit: (person: PersonBalances, balance: LeaveBalance, form: FormAllowance) => void
}

export function TeamLeaveTable({ forms, people, onEdit }: TeamLeaveTableProps) {
  return (
    // On a phone each person becomes a card, so the grid's width only applies from tablet up.
    <Table.ScrollContainer
      minWidth={320 + forms.length * 220}
      classNames={{ scrollContainerInner: classes.inner }}
    >
      <Table
        striped
        stickyHeader
        verticalSpacing="xs"
        className={classes.table}
        aria-label="Leave balances by person"
      >
        <Table.Thead>
          <Table.Tr>
            <Table.Th scope="col" className={classes.person}>
              Person
            </Table.Th>
            {forms.map((form) => (
              <Table.Th key={form.formId} scope="col">
                {form.formName}
                <Text span size="xs" c="dimmed" fw={400}>
                  {' '}
                  · {form.allowance} a year
                </Text>
              </Table.Th>
            ))}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {people.map((person) => (
            <Table.Tr key={person.userId}>
              <Table.Th scope="row" className={classes.person}>
                <Text size="sm" fw={500}>
                  {person.name}
                </Text>
              </Table.Th>
              {forms.map((form) => {
                const balance = person.balances.find((one) => one.formId === form.formId)
                if (!balance) return <Table.Td key={form.formId}>—</Table.Td>
                const label = `Change ${person.name}’s ${form.formName} allowance`
                return (
                  <Table.Td key={form.formId}>
                    <Group gap="xs" wrap="nowrap" justify="space-between">
                      <div>
                        {/* The header names the column for a screen reader; this is its phone twin. */}
                        <Text
                          size="xs"
                          c="dimmed"
                          fw={500}
                          className={classes.formLabel}
                          aria-hidden
                        >
                          {form.formName}
                        </Text>
                        <BalanceCell balance={balance} />
                        <Text size="xs" c="dimmed">
                          {balance.used} used
                          {balance.pending > 0 ? ` · ${balance.pending} pending` : ''}
                        </Text>
                      </div>
                      <Tooltip label={label}>
                        <ActionIcon
                          variant="subtle"
                          size="lg"
                          className={touch.target}
                          aria-label={label}
                          onClick={() => onEdit(person, balance, form)}
                        >
                          <IconPencil size={18} aria-hidden="true" />
                        </ActionIcon>
                      </Tooltip>
                    </Group>
                  </Table.Td>
                )
              })}
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  )
}
