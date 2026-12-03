import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen } from '@/test/render'
import type { TaskRow, TaskStatusRow } from '../schema'
import { TaskProperties, type TaskPropertiesEditing } from './task-properties'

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

  it('stays read-only without an editing handler', () => {
    render(<TaskProperties task={TASK} />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

const DONE: TaskStatusRow = {
  id: 'status-done',
  name: 'Done',
  color: '#1346C5',
  category: 'done',
  sortOrder: 2,
}

const DANA = { userId: 'user-1', name: 'Dana Reyes' }
const SAM = { userId: 'user-2', name: 'Sam Ortiz' }

function editing() {
  return {
    statuses: [BACKLOG, DONE],
    people: [DANA, SAM],
    onChange: vi.fn<TaskPropertiesEditing['onChange']>(),
  }
}

describe('TaskProperties editing', () => {
  it('names each property button by its value and what it does', async () => {
    const { container } = render(<TaskProperties task={TASK} editing={editing()} />)

    expect(screen.getByRole('button', { name: 'Status: Backlog. Change status' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Priority: Normal. Change priority' })).toBeVisible()
    expect(
      screen.getByRole('button', { name: 'Assignee: Unassigned. Change assignees' }),
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Due: no due date. Change due date' })).toBeVisible()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('moves the task to the status picked', async () => {
    const user = userEvent.setup()
    const edit = editing()
    render(<TaskProperties task={TASK} editing={edit} />)

    await user.click(screen.getByRole('button', { name: /Change status/ }))
    await user.click(await screen.findByRole('menuitemradio', { name: 'Done' }))

    expect(edit.onChange).toHaveBeenCalledWith({ status: DONE })
  })

  it('does nothing when the current status is picked again', async () => {
    const user = userEvent.setup()
    const edit = editing()
    render(<TaskProperties task={TASK} editing={edit} />)

    await user.click(screen.getByRole('button', { name: /Change status/ }))
    await user.click(await screen.findByRole('menuitemradio', { name: 'Backlog' }))

    expect(edit.onChange).not.toHaveBeenCalled()
  })

  it('changes the priority', async () => {
    const user = userEvent.setup()
    const edit = editing()
    render(<TaskProperties task={TASK} editing={edit} />)

    await user.click(screen.getByRole('button', { name: /Change priority/ }))
    await user.click(await screen.findByRole('menuitemradio', { name: 'Urgent' }))

    expect(edit.onChange).toHaveBeenCalledWith({ priority: 'urgent' })
  })

  it('adds and removes people, ticking the ones already on it', async () => {
    const user = userEvent.setup()
    const edit = editing()
    render(<TaskProperties task={{ ...TASK, assignees: [DANA] }} editing={edit} />)

    await user.click(screen.getByRole('button', { name: /Change assignees/ }))
    expect(await screen.findByRole('menuitemcheckbox', { name: 'Dana Reyes' })).toHaveAttribute(
      'aria-checked',
      'true',
    )

    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Sam Ortiz' }))
    expect(edit.onChange).toHaveBeenLastCalledWith({ assignees: [DANA, SAM] })

    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Dana Reyes' }))
    expect(edit.onChange).toHaveBeenLastCalledWith({ assignees: [] })
  })

  it('clears the due date', async () => {
    const user = userEvent.setup()
    const edit = editing()
    render(
      <TaskProperties task={{ ...TASK, dueDate: '2026-12-10T00:00:00.000Z' }} editing={edit} />,
    )

    await user.click(screen.getByRole('button', { name: 'Due: 2026-12-10. Change due date' }))
    await user.click(await screen.findByRole('button', { name: 'Clear due date' }))

    expect(edit.onChange).toHaveBeenCalledWith({ dueDate: '' })
  })

  it('sets the due date from a quick pick', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 4, 9, 0))
    const user = userEvent.setup()
    const edit = editing()
    render(<TaskProperties task={TASK} editing={edit} />)

    await user.click(screen.getByRole('button', { name: /Change due date/ }))
    await user.click(await screen.findByRole('button', { name: 'Tomorrow' }))

    expect(edit.onChange).toHaveBeenCalledWith({ dueDate: '2026-12-05' })
    vi.useRealTimers()
  })

  it('opens the calendar on the month the task is due', async () => {
    const user = userEvent.setup()
    render(
      <TaskProperties
        task={{ ...TASK, dueDate: '2026-10-29T00:00:00.000Z' }}
        editing={editing()}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Change due date/ }))

    expect(await screen.findByText('October 2026')).toBeVisible()
  })
})
