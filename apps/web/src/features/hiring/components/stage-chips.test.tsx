import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent } from '@/test/render'
import { StageChips } from './stage-chips'

const STAGES = [
  { id: 'applied', name: 'Applied', count: 3 },
  { id: 'interview', name: 'Interview', count: 0 },
]

describe('StageChips', () => {
  it('lists each stage with its count and marks the one on screen', async () => {
    const { container } = render(
      <StageChips stages={STAGES} activeId="applied" onPick={() => undefined} />,
    )

    expect(screen.getByRole('button', { name: 'Applied · 3' })).toHaveAttribute(
      'aria-current',
      'true',
    )
    expect(screen.getByRole('button', { name: 'Interview · 0' })).not.toHaveAttribute(
      'aria-current',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('jumps to the stage that is tapped', async () => {
    const onPick = vi.fn()
    render(<StageChips stages={STAGES} activeId="applied" onPick={onPick} />)

    await userEvent.setup().click(screen.getByRole('button', { name: 'Interview · 0' }))

    expect(onPick).toHaveBeenCalledWith('interview')
  })
})
