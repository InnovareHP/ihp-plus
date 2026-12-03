import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen } from '@/test/render'
import type { LibraryQuery } from '../schema'
import { LibraryTrail } from './library-trail'

function queryAt(path: string): LibraryQuery {
  return { path, sortBy: 'name', sortDirection: 'asc' }
}

describe('LibraryTrail', () => {
  it('offers one step back to the parent folder for a phone', async () => {
    const { container } = render(
      <LibraryTrail pathname="/library" query={queryAt('Clients/Acme')} />,
    )

    expect(screen.getByRole('link', { name: 'Back to Clients' })).toHaveAttribute(
      'href',
      '/library?path=Clients',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has nothing to step back to at the top of the library', () => {
    render(<LibraryTrail pathname="/library" query={queryAt('')} />)

    expect(screen.queryByRole('link', { name: /^Back to/ })).not.toBeInTheDocument()
  })
})
