'use client'

import { Menu, Text } from '@mantine/core'
import type { ReactNode } from 'react'
import type { TaskAssigneeRef } from '../schema'
import { PropertyTrigger } from './property-trigger'
import classes from './task-properties.module.css'

export function TaskAssigneePicker({
  value,
  people,
  onChange,
  children,
}: {
  value: readonly TaskAssigneeRef[]
  people: readonly TaskAssigneeRef[]
  onChange: (assignees: readonly TaskAssigneeRef[]) => void
  children: ReactNode
}) {
  const chosen = new Set(value.map((one) => one.userId))
  const summary = value.length > 0 ? value.map((one) => one.name).join(', ') : 'Unassigned'

  return (
    // Several people can share a task, so the list stays open while they are ticked.
    <Menu position="bottom-start" withinPortal closeOnItemClick={false}>
      <Menu.Target>
        <PropertyTrigger label={`Assignee: ${summary}. Change assignees`}>
          {children}
        </PropertyTrigger>
      </Menu.Target>
      <Menu.Dropdown className={classes.peopleDropdown}>
        {people.length === 0 ? (
          <Text size="sm" c="dimmed" p="sm">
            No teammates to assign yet.
          </Text>
        ) : (
          people.map((person) => (
            <Menu.CheckboxItem
              key={person.userId}
              className={classes.option}
              checked={chosen.has(person.userId)}
              onChange={(on) =>
                onChange(
                  on ? [...value, person] : value.filter((one) => one.userId !== person.userId),
                )
              }
            >
              {person.name}
            </Menu.CheckboxItem>
          ))
        )}
      </Menu.Dropdown>
    </Menu>
  )
}
