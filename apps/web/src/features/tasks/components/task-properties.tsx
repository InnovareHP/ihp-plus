import { Avatar, Box, Group, Text } from '@mantine/core'
import type { ReactNode } from 'react'
import {
  isTaskOverdue,
  TASK_PRIORITY_COLORS,
  TASK_PRIORITY_LABELS,
  type TaskAssigneeRef,
  type TaskPriority,
  type TaskRow,
  type TaskStatusRow,
} from '../schema'
import classes from './task-properties.module.css'
import { TaskAssigneePicker } from './task-assignee-picker'
import { TaskDuePicker } from './task-due-picker'
import { TaskPriorityPicker } from './task-priority-picker'
import { TaskStatusPicker } from './task-status-picker'

/** One property changed from the task window; the caller saves it. */
export type TaskPropertyChange =
  | { status: TaskStatusRow }
  | { priority: TaskPriority }
  | { assignees: readonly TaskAssigneeRef[] }
  | { dueDate: string }

export interface TaskPropertiesEditing {
  statuses: readonly TaskStatusRow[]
  people: readonly TaskAssigneeRef[]
  onChange: (change: TaskPropertyChange) => void
}

const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

/** Where a task stands, as labelled lines rather than a row of badges that needed decoding. */
export function TaskProperties({
  task,
  editing,
}: {
  task: TaskRow
  /** Given, each line opens a picker; left out, the lines are read-only. */
  editing?: TaskPropertiesEditing
}) {
  const overdue = isTaskOverdue(task)
  const editable = (picker: (value: ReactNode) => ReactNode, value: ReactNode) =>
    editing ? picker(value) : value

  return (
    <Box component="dl" className={classes.list}>
      <dt>Status</dt>
      <dd>
        {editable(
          (value) => (
            <TaskStatusPicker
              value={task.status}
              statuses={editing?.statuses ?? []}
              onChange={(status) => editing?.onChange({ status })}
            >
              {value}
            </TaskStatusPicker>
          ),
          <Group gap={8} wrap="nowrap">
            <Box className={classes.dot} bg={task.status.color || 'gray'} aria-hidden />
            {task.status.name}
          </Group>,
        )}
      </dd>

      <dt>Priority</dt>
      <dd>
        {editable(
          (value) => (
            <TaskPriorityPicker
              value={task.priority}
              onChange={(priority) => editing?.onChange({ priority })}
            >
              {value}
            </TaskPriorityPicker>
          ),
          <Group gap={8} wrap="nowrap">
            <Box className={classes.dot} bg={TASK_PRIORITY_COLORS[task.priority]} aria-hidden />
            {TASK_PRIORITY_LABELS[task.priority]}
          </Group>,
        )}
      </dd>

      <dt>Assignee</dt>
      <dd>
        {editable(
          (value) => (
            <TaskAssigneePicker
              value={task.assignees}
              people={editing?.people ?? []}
              onChange={(assignees) => editing?.onChange({ assignees })}
            >
              {value}
            </TaskAssigneePicker>
          ),
          task.assignees.length > 0 ? (
            <Group gap={8} wrap="nowrap">
              <Avatar.Group spacing={6}>
                {task.assignees.slice(0, 3).map((one) => (
                  <Avatar key={one.userId} name={one.name} color="initials" size={24} aria-hidden />
                ))}
              </Avatar.Group>
              <Text inherit truncate>
                {task.assignees.map((one) => one.name).join(', ')}
              </Text>
            </Group>
          ) : (
            <Text inherit c="dimmed">
              Unassigned
            </Text>
          ),
        )}
      </dd>

      {task.startDate ? (
        <>
          <dt>Starts</dt>
          <dd>{date.format(new Date(task.startDate))}</dd>
        </>
      ) : null}

      <dt>Due</dt>
      <dd>
        {editable(
          (value) => (
            <TaskDuePicker
              value={task.dueDate ? task.dueDate.slice(0, 10) : ''}
              onChange={(dueDate) => editing?.onChange({ dueDate })}
            >
              {value}
            </TaskDuePicker>
          ),
          task.dueDate ? (
            // Colour alone never carries "late", so the word is there too.
            <Text inherit c={overdue ? 'red' : undefined} fw={overdue ? 600 : undefined}>
              {overdue ? 'Overdue · ' : ''}
              {date.format(new Date(task.dueDate))}
            </Text>
          ) : (
            <Text inherit c="dimmed">
              No due date
            </Text>
          ),
        )}
      </dd>
    </Box>
  )
}
