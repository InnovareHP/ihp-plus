'use client'

import { Box, Group, Menu } from '@mantine/core'
import type { ReactNode } from 'react'
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_COLORS,
  TASK_PRIORITY_LABELS,
  type TaskPriority,
} from '../schema'
import { PropertyTrigger } from './property-trigger'
import classes from './task-properties.module.css'

export function TaskPriorityPicker({
  value,
  onChange,
  children,
}: {
  value: TaskPriority
  onChange: (priority: TaskPriority) => void
  children: ReactNode
}) {
  return (
    <Menu position="bottom-start" withinPortal>
      <Menu.Target>
        <PropertyTrigger label={`Priority: ${TASK_PRIORITY_LABELS[value]}. Change priority`}>
          {children}
        </PropertyTrigger>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.RadioGroup
          value={value}
          onChange={(next) => {
            const priority = TASK_PRIORITIES.find((one) => one === next)
            if (priority && priority !== value) onChange(priority)
          }}
        >
          {TASK_PRIORITIES.map((priority) => (
            <Menu.RadioItem key={priority} value={priority} className={classes.option}>
              <Group gap={8} wrap="nowrap">
                <Box className={classes.dot} bg={TASK_PRIORITY_COLORS[priority]} aria-hidden />
                {TASK_PRIORITY_LABELS[priority]}
              </Group>
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
      </Menu.Dropdown>
    </Menu>
  )
}
