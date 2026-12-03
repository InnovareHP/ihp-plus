import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent } from '@/test/render'
import type { TaskRow as Task, TaskStatusRow } from '../schema'
import { TaskRow } from './task-row'

const TODO: TaskStatusRow = {
  id: 'status-todo',
  name: 'To do',
  color: '#95E5DC',
  category: 'active',
  sortOrder: 1,
}

const TASK: Task = {
  id: 'task-1',
  taskNumber: 14,
  name: 'Send the renewal pack',
  description: '',
  priority: 'normal',
  projectId: 'project-1',
  listId: 'list-1',
  statusId: TODO.id,
  status: TODO,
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

const handlers = {
  onSelect: vi.fn(),
  onOpen: vi.fn(),
  onToggleComplete: vi.fn(),
  onMoveUp: vi.fn(),
  onMoveDown: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
}

function renderRow(props: { isSelected?: boolean; canMoveUp?: boolean } = {}) {
  return render(
    <ul>
      <TaskRow
        task={TASK}
        canMoveUp={props.canMoveUp ?? true}
        canMoveDown
        isSelected={props.isSelected ?? false}
        {...handlers}
      />
    </ul>,
  )
}

describe('TaskRow', () => {
  beforeEach(() => vi.clearAllMocks())

  it('picks and moves a task from its menu, where a phone keeps those controls', async () => {
    const user = userEvent.setup()
    renderRow()

    await user.click(screen.getByRole('button', { name: 'Actions for Send the renewal pack' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Select task' }))
    expect(handlers.onSelect).toHaveBeenCalledWith(TASK, true)

    await user.click(screen.getByRole('button', { name: 'Actions for Send the renewal pack' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Move down' }))
    expect(handlers.onMoveDown).toHaveBeenCalledWith(TASK)
  })

  it('offers to deselect a picked task and will not move the first one up', async () => {
    const user = userEvent.setup()
    const { container } = renderRow({ isSelected: true, canMoveUp: false })
    expect(await axe(container)).toHaveNoViolations()

    await user.click(screen.getByRole('button', { name: 'Actions for Send the renewal pack' }))
    expect(await screen.findByRole('menuitem', { name: 'Deselect task' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Move up' })).toBeDisabled()
  })
})
