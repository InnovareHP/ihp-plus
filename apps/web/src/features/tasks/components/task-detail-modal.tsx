'use client'

import { Badge, Box, Modal, Tabs, Text } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { type TaskAssigneeRef, type TaskRow, type TaskTab } from '../schema'
import { formatDuration } from '../utils/duration'
import { TaskAboutPanel } from './task-about-panel'
import { TaskCommentsPanel } from './task-comments-panel'
import { TaskHistoryPanel } from './task-history-panel'
import { TaskProperties, type TaskPropertiesEditing } from './task-properties'
import classes from './task-detail-modal.module.css'
import { TaskTimePanel } from './task-time-panel'

export interface TaskDetailModalProps {
  task: TaskRow | null
  /** Which panel is open. It lives in the URL, so a link can point at the conversation. */
  tab: TaskTab
  onTabChange: (tab: TaskTab) => void
  /** Opening a subtask means opening the task it is. */
  onOpenTask: (taskId: string) => void
  viewer: TaskAssigneeRef
  colleagues: readonly TaskAssigneeRef[]
  /** Lets the status, priority, assignee and due lines be changed in place. */
  editing?: TaskPropertiesEditing
  onClose: () => void
}

export function TaskDetailModal({
  task,
  tab,
  onTabChange,
  viewer,
  colleagues,
  editing,
  onClose,
  onOpenTask,
}: TaskDetailModalProps) {
  // A dialog this tall has nowhere to go on a phone, so there it takes the screen.
  const narrow = useMediaQuery('(max-width: 48em)')

  return (
    <Modal
      opened={task !== null}
      onClose={onClose}
      size="xl"
      centered
      fullScreen={narrow}
      title={
        task ? (
          <>
            <Text span c="dimmed" inherit fw={500}>
              #{task.taskNumber}
            </Text>{' '}
            {task.name}
          </>
        ) : (
          'Task'
        )
      }
      classNames={{ title: classes.title }}
      closeButtonProps={{ 'aria-label': 'Close this task' }}
      // The conversation grows without end; the dialog scrolls rather than the page behind it.
      styles={{ content: { maxHeight: '85vh' } }}
    >
      {task ? (
        <Tabs
          value={tab}
          onChange={(next) => onTabChange((next ?? 'task') as TaskTab)}
          // Panels stay mounted: switching tabs must not throw away a half-typed comment.
          keepMounted
        >
          {/* Above the tabs, because where a task stands is why the dialog was opened. */}
          <Box mb="lg">
            <TaskProperties task={task} editing={editing} />
          </Box>

          <Tabs.List aria-label={`Task #${task.taskNumber}`} mb="md" className={classes.tabs}>
            <Tabs.Tab value="task">Task</Tabs.Tab>
            <Tabs.Tab
              value="comments"
              // Read out as a sentence; the badge beside the word is not one on its own.
              aria-label={task.commentCount > 0 ? `Comments (${task.commentCount})` : 'Comments'}
              // The count is the reason to open the tab, so it shows without opening it.
              rightSection={
                task.commentCount > 0 ? (
                  <Badge size="sm" variant="light" circle>
                    {task.commentCount}
                  </Badge>
                ) : null
              }
            >
              Comments
            </Tabs.Tab>
            <Tabs.Tab
              value="time"
              aria-label={
                task.trackedSeconds > 0 ? `Time (${formatDuration(task.trackedSeconds)})` : 'Time'
              }
              rightSection={
                task.trackedSeconds > 0 ? (
                  <Badge size="sm" variant="light">
                    {formatDuration(task.trackedSeconds)}
                  </Badge>
                ) : null
              }
            >
              Time
            </Tabs.Tab>
            <Tabs.Tab value="history">History</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="task">
            <TaskAboutPanel task={task} onOpenTask={onOpenTask} />
          </Tabs.Panel>

          <Tabs.Panel value="comments">
            <TaskCommentsPanel task={task} viewer={viewer} colleagues={colleagues} />
          </Tabs.Panel>

          <Tabs.Panel value="time">
            <TaskTimePanel task={task} viewerId={viewer.userId} />
          </Tabs.Panel>

          <Tabs.Panel value="history">
            <TaskHistoryPanel task={task} isActive={tab === 'history'} />
          </Tabs.Panel>
        </Tabs>
      ) : null}
    </Modal>
  )
}
