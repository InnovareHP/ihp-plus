import { describe, expect, it, vi } from 'vitest'
import { render, screen, userEvent } from '@/test/render'
import { PostComposer } from './post-composer'

describe('PostComposer', () => {
  it('unfolds from its one-line prompt and folds back without losing the draft', async () => {
    const user = userEvent.setup()
    render(<PostComposer people={[]} onPost={vi.fn()} />)

    const prompt = screen.getByRole('button', { name: /Share an update…/ })
    expect(prompt).toHaveAttribute('aria-expanded', 'false')

    await user.click(prompt)
    expect(prompt).toHaveAttribute('aria-expanded', 'true')
    await user.type(screen.getByLabelText(/Share an update/), 'Welcome, Ada!')

    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(prompt).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByLabelText(/Share an update/)).toHaveValue('Welcome, Ada!')
  })
})
