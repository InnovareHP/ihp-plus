import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent } from '@/test/render'
import { ChecklistActions } from './checklist-actions'

describe('ChecklistActions', () => {
  it('offers every day-level action from one menu, where a phone keeps them', async () => {
    const user = userEvent.setup()
    const actions = { onToday: vi.fn(), onEditTimes: vi.fn(), onDownload: vi.fn(), onAdd: vi.fn() }
    const { container } = render(
      <ChecklistActions isToday={false} isDownloading={false} {...actions} />,
    )
    expect(await axe(container)).toHaveNoViolations()

    await user.click(screen.getByRole('button', { name: 'More checklist actions' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Go to today' }))
    expect(actions.onToday).toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'More checklist actions' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Download PDF report' }))
    expect(actions.onDownload).toHaveBeenCalled()
  })

  it('leaves out what the viewer cannot do, and today when already there', async () => {
    const user = userEvent.setup()
    render(<ChecklistActions isToday isDownloading={false} onToday={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'More checklist actions' }))

    expect(await screen.findByRole('menuitem', { name: 'Go to today' })).toBeDisabled()
    expect(screen.queryByRole('menuitem', { name: 'Add website' })).not.toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: 'Edit check times' })).not.toBeInTheDocument()
  })
})
