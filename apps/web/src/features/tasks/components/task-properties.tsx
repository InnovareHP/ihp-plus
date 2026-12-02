import { Avatar, Box, Group, Text } from '@mantine/core'
import { isTaskOverdue, TASK_PRIORITY_COLORS, TASK_PRIORITY_LABELS, type TaskRow } from '../schema'
import classes from './task-properties.module.css'

const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

/** Where a task stands, as labelled lines rather than a row of badges that needed decoding. */
export function TaskProperties({ task }: { task: TaskRow }) {
  const overdue = isTaskOverdue(task)

  return (
    <Box component="dl" className={classes.list}>
      <dt>Status</dt>
      <dd>
        <Group gap={8} wrap="nowrap">
          <Box className={classes.dot} bg={task.status.color || 'gray'} aria-hidden />
          {task.status.name}
        </Group>
      </dd>

      <dt>Priority</dt>
      <dd>
        <Group gap={8} wrap="nowrap">
          <Box className={classes.dot} bg={TASK_PRIORITY_COLORS[task.priority]} aria-hidden />
          {TASK_PRIORITY_LABELS[task.priority]}
        </Group>
      </dd>

      <dt>Assignee</dt>
      <dd>
        {task.assignees.length > 0 ? (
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
        {task.dueDate ? (
          // Colour alone never carries "late", so the word is there too.
          <Text inherit c={overdue ? 'red' : undefined} fw={overdue ? 600 : undefined}>
            {overdue ? 'Overdue · ' : ''}
            {date.format(new Date(task.dueDate))}
          </Text>
        ) : (
          <Text inherit c="dimmed">
            No due date
          </Text>
        )}
      </dd>
    </Box>
  )
}
