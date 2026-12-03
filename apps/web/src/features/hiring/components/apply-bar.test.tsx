import { describe, expect, it } from 'vitest'
import { render, screen } from '@/test/render'
import { ApplyBar } from './apply-bar'

describe('ApplyBar', () => {
  it('links to the form section', () => {
    render(<ApplyBar targetId="apply" />)

    expect(screen.getByRole('link', { name: 'Apply now' })).toHaveAttribute('href', '#apply')
  })
})
