import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent } from '@/test/render'
import { PostBody } from './post-body'

const LONG = Array.from({ length: 10 }, (_, line) => `Line ${line + 1} of the notice.`).join('\n')

describe('PostBody', () => {
  it('folds a long post and unfolds it on request', async () => {
    const user = userEvent.setup()
    const { container } = render(<PostBody body={LONG} />)

    const more = screen.getByRole('button', { name: 'Show more' })
    expect(more).toHaveAttribute('aria-expanded', 'false')
    expect(await axe(container)).toHaveNoViolations()

    await user.click(more)

    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('offers no control on a short post', () => {
    render(<PostBody body="Welcome, Ada!" />)

    expect(screen.getByText('Welcome, Ada!')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Show more' })).not.toBeInTheDocument()
  })
})
