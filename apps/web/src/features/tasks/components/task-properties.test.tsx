import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen } from '@/test/render'
import type { TaskRow, TaskStatusRow } from '../schema'
import { TaskProperties } from './task-properties'

const BACKLOG: TaskStatusRow = {
  id: 'status-backlog',
  name: 'Backlog',
  color: '#95E5DC',
  category: 'active',
  sortOrder: 1,
}

const TASK: TaskRow = {
  id: 'task-1',
  taskNumber: 18,
  name: 'People and clients: detail views',
  description: '',
  priority: 'normal',
  projectId: 'project-1',
  listId: 'list-1',
  statusId: BACKLOG.id,
  status: BACKLOG,
  assignees: [],
  startDate: undefined,
  dueDate: undefined,
  completedAt: undefined,
  isArchived: false,
  position: 1024,
  createdAt: '2026-09-01T00:00:00.000Z',
  updatedAt: '2026-09-01T00:00:00.000Z',
  commentCount: 0,
  attachmentCount: 0,
  trackedSeconds: 0,
  parentId: undefined,
  parentName: undefined,
  parentNumber: undefined,
  subtasks: [],
}

describe('TaskProperties', () => {
  it('labels each property, saying so plainly when one is not set', async () => {
    const { container } = render(<TaskProperties task={TASK} />)

    expect(screen.getByText('Status').nextElementSibling).toHaveTextContent('Backlog')
    expect(screen.getByText('Priority').nextElementSibling).toHaveTextContent('Normal')
    expect(screen.getByText('Assignee').nextElementSibling).toHaveTextContent('Unassigned')
    expect(screen.getByText('Due').nextElementSibling).toHaveTextContent('No due date')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('names the people on it and says when it is overdue in words', () => {
    render(
      <TaskProperties
        task={{
          ...TASK,
          assignees: [{ userId: 'user-1', name: 'Dana Reyes' }],
          dueDate: '2020-01-15T00:00:00.000Z',
        }}
      />,
    )

    expect(screen.getByText('Assignee').nextElementSibling).toHaveTextContent('Dana Reyes')
    expect(screen.getByText('Due').nextElementSibling).toHaveTextContent(/^Overdue · /)
  })
})
