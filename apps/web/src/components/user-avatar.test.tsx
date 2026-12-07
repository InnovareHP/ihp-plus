import { fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@/test/render'
import { UserAvatar } from './user-avatar'

const PHOTO = '/app/api/people/u1/photo'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('UserAvatar', () => {
  it('shows the initials when there is no photo', () => {
    render(<UserAvatar name="Dana Reyes" size={32} />)

    expect(screen.getByText('DR')).toBeInTheDocument()
  })

  it('swaps a photo that fails while loading for the initials', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false)
    const { container } = render(<UserAvatar name="Dana Reyes" photoUrl={PHOTO} size={32} />)
    const img = container.querySelector('img')
    expect(img).not.toBeNull()

    fireEvent.error(img as HTMLImageElement)

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('DR')).toBeInTheDocument()
  })

  it('catches a photo that had already failed before the page was interactive', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(0)
    const { container } = render(<UserAvatar name="Dana Reyes" photoUrl={PHOTO} size={32} />)

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('DR')).toBeInTheDocument()
  })
})
