'use client'

import { Box, Group, Menu } from '@mantine/core'
import type { ReactNode } from 'react'
import type { TaskStatusRow } from '../schema'
import { PropertyTrigger } from './property-trigger'
import classes from './task-properties.module.css'

export function TaskStatusPicker({
  value,
  statuses,
  onChange,
  children,
}: {
  value: TaskStatusRow
  statuses: readonly TaskStatusRow[]
  onChange: (status: TaskStatusRow) => void
  children: ReactNode
}) {
  return (
    <Menu position="bottom-start" withinPortal>
      <Menu.Target>
        <PropertyTrigger label={`Status: ${value.name}. Change status`}>{children}</PropertyTrigger>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.RadioGroup
          value={value.id}
          onChange={(id) => {
            const next = statuses.find((status) => status.id === id)
            if (next && next.id !== value.id) onChange(next)
          }}
        >
          {statuses.map((status) => (
            <Menu.RadioItem key={status.id} value={status.id} className={classes.option}>
              <Group gap={8} wrap="nowrap">
                <Box className={classes.dot} bg={status.color || 'gray'} aria-hidden />
                {status.name}
              </Group>
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
      </Menu.Dropdown>
    </Menu>
  )
}
