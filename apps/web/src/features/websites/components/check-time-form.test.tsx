import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent } from '@/test/render'
import { CheckTimeForm } from './check-time-form'

const BOTH = ['clock_in', 'clock_out'] as const

describe('CheckTimeForm', () => {
  it('saves the typed time and closes', async () => {
    const onSave = vi.fn(async () => undefined)
    const onClose = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <CheckTimeForm
        rounds={['clock_in']}
        defaults={{ clock_in: '20:05' }}
        onSave={onSave}
        onClose={onClose}
      />,
    )

    const input = screen.getByLabelText(/Time in checked at/)
    expect(input).toBeRequired()
    expect(screen.queryByLabelText(/Time out checked at/)).not.toBeInTheDocument()
    await user.clear(input)
    await user.type(input, '21:40')
    await user.click(screen.getByRole('button', { name: 'Save time' }))

    expect(onSave).toHaveBeenCalledWith({ clock_in: '21:40' })
    expect(onClose).toHaveBeenCalled()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('saves time in and time out together', async () => {
    const onSave = vi.fn(async () => undefined)
    const user = userEvent.setup()
    const { container } = render(
      <CheckTimeForm
        rounds={BOTH}
        defaults={{ clock_in: '20:05', clock_out: '04:10' }}
        onSave={onSave}
        onClose={vi.fn()}
      />,
    )

    const timeOut = screen.getByLabelText(/Time out checked at/)
    await user.clear(timeOut)
    await user.type(timeOut, '03:55')
    await user.click(screen.getByRole('button', { name: 'Save times' }))

    expect(onSave).toHaveBeenCalledWith({ clock_in: '20:05', clock_out: '03:55' })
    expect(await axe(container)).toHaveNoViolations()
  })

  it('asks for a time when the field is empty', async () => {
    const onSave = vi.fn(async () => undefined)
    const user = userEvent.setup()
    render(
      <CheckTimeForm
        rounds={['clock_in']}
        defaults={{ clock_in: '20:05' }}
        onSave={onSave}
        onClose={vi.fn()}
      />,
    )

    await user.clear(screen.getByLabelText(/Time in checked at/))
    await user.click(screen.getByRole('button', { name: 'Save time' }))

    expect(await screen.findByText('Enter the time the check ran.')).toBeInTheDocument()
    expect(screen.getByLabelText(/Time in checked at/)).toHaveAttribute('aria-invalid', 'true')
    expect(onSave).not.toHaveBeenCalled()
  })

  it('refuses a time out before the time in', async () => {
    const onSave = vi.fn(async () => undefined)
    const user = userEvent.setup()
    render(
      <CheckTimeForm
        rounds={BOTH}
        defaults={{ clock_in: '22:00', clock_out: '21:00' }}
        onSave={onSave}
        onClose={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Save times' }))

    expect(await screen.findByText('Time out has to be after time in.')).toBeInTheDocument()
    expect(screen.getByLabelText(/Time out checked at/)).toHaveAttribute('aria-invalid', 'true')
    expect(onSave).not.toHaveBeenCalled()
  })

  it('announces a server refusal and stays open', async () => {
    const onClose = vi.fn()
    const user = userEvent.setup()
    render(
      <CheckTimeForm
        rounds={['clock_in']}
        defaults={{ clock_in: '20:05' }}
        onSave={async () => {
          throw new Error('That time has not happened yet. Pick a time that has passed.')
        }}
        onClose={onClose}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Save time' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('That time has not happened yet.')
    expect(onClose).not.toHaveBeenCalled()
  })
})
