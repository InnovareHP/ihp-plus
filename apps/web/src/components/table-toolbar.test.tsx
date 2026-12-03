import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor } from '@/test/render'
import { TableToolbar, type FilterControl } from './table-toolbar'

const setQuery = vi.fn()
const clearFilters = vi.fn()

const FILTERS: readonly FilterControl[] = [
  {
    kind: 'multi',
    key: 'teamIds',
    label: 'Department',
    options: [
      { value: 'team-1', label: 'Finance' },
      { value: 'team-2', label: 'Executive' },
      { value: 'team-3', label: 'Creatives (4)', chipLabel: 'Creatives' },
    ],
  },
  {
    kind: 'select',
    key: 'status',
    label: 'Status',
    options: [
      { value: 'active', label: 'Active' },
      { value: 'suspended', label: 'Suspended' },
    ],
  },
  { kind: 'toggle', key: 'emptyOnly', label: 'Only empty departments' },
  { kind: 'dateRange', fromKey: 'from', toKey: 'to', label: 'Start date' },
]

const EMPTY = { search: '', teamIds: [], status: '', emptyOnly: false, from: '', to: '' }

const user = () => userEvent.setup()

function renderToolbar(query: Record<string, unknown> = EMPTY) {
  return render(
    <TableToolbar
      label="departments"
      query={query}
      setQuery={setQuery}
      clearFilters={clearFilters}
      filters={FILTERS}
    />,
  )
}

describe('TableToolbar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('reaches the main action last, after search and filters, as a phone lays it out', async () => {
    const person = user()
    render(
      <TableToolbar
        label="departments"
        query={EMPTY}
        setQuery={setQuery}
        clearFilters={clearFilters}
        filters={FILTERS}
        action={<button type="button">More</button>}
        primaryAction={<button type="button">New department</button>}
      />,
    )

    await person.tab()
    expect(screen.getByRole('searchbox', { name: 'Search departments' })).toHaveFocus()
    await person.tab()
    expect(screen.getByRole('button', { name: 'Filters' })).toHaveFocus()
    await person.tab()
    expect(screen.getByRole('button', { name: 'More' })).toHaveFocus()
    await person.tab()
    expect(screen.getByRole('button', { name: 'New department' })).toHaveFocus()
  })

  it('debounces what is typed into the search box into the query', async () => {
    const person = user()
    renderToolbar()

    await person.type(screen.getByRole('searchbox', { name: 'Search departments' }), 'fin')

    await waitFor(() => expect(setQuery).toHaveBeenCalledWith({ search: 'fin' }))
  })

  it('keeps the advanced filters behind a drawer rather than on the page', async () => {
    const person = user()
    renderToolbar()

    expect(screen.queryByRole('textbox', { name: 'Department' })).not.toBeInTheDocument()

    await person.click(screen.getByRole('button', { name: /^Filters/ }))

    expect(await screen.findByText('Filter departments')).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Only empty departments' })).toBeInTheDocument()
    expect(screen.getByLabelText('Start date, from')).toBeInTheDocument()
  })

  it('applies a choice from the drawer to the query', async () => {
    const person = user()
    renderToolbar()

    await person.click(screen.getByRole('button', { name: /^Filters/ }))
    await person.click(await screen.findByRole('switch', { name: 'Only empty departments' }))

    expect(setQuery).toHaveBeenCalledWith({ emptyOnly: true })
  })

  it('counts a select at its "no filter" value as no filter, with no chip', () => {
    render(
      <TableToolbar
        label="tasks"
        query={{ search: '', assignee: 'all' }}
        setQuery={setQuery}
        clearFilters={clearFilters}
        filters={[
          {
            kind: 'select',
            key: 'assignee',
            label: 'Assigned to',
            none: 'all',
            options: [{ value: 'mine', label: 'Assigned to me' }],
          },
        ]}
      />,
    )

    // Before the fix every task board showed "Filters 2" with chips reading "ALL" and "ANY".
    expect(screen.getByRole('button', { name: 'Filters' })).toBeInTheDocument()
    expect(screen.queryByText('Filtered by')).not.toBeInTheDocument()
  })

  it('shows one chip per applied value, with the option label rather than its id', () => {
    renderToolbar({ ...EMPTY, teamIds: ['team-1', 'team-2'], status: 'active' })

    expect(screen.getByText('Finance')).toBeInTheDocument()
    expect(screen.getByText('Executive')).toBeInTheDocument()
    expect(screen.getByText('Active')).toBeInTheDocument()
  })

  it('removes a single value from a chip without clearing the rest', async () => {
    const person = user()
    renderToolbar({ ...EMPTY, teamIds: ['team-1', 'team-2'] })

    await person.click(screen.getByRole('button', { name: 'Remove the Finance filter' }))

    expect(setQuery).toHaveBeenCalledWith({ teamIds: ['team-2'] })
  })

  it('names a chip by its short label when the option carries a count', () => {
    renderToolbar({ ...EMPTY, teamIds: ['team-3'] })

    expect(screen.getByRole('button', { name: 'Remove the Creatives filter' })).toBeInTheDocument()
    expect(screen.queryByText('Creatives (4)')).not.toBeInTheDocument()
  })

  it('removes a filter from a tap anywhere on its chip, not only the cross', async () => {
    const person = user()
    renderToolbar({ ...EMPTY, teamIds: ['team-1', 'team-2'] })

    await person.click(screen.getByText('Finance'))

    expect(setQuery).toHaveBeenCalledWith({ teamIds: ['team-2'] })
  })

  it('describes a date range as one chip that clears both ends', async () => {
    const person = user()
    renderToolbar({ ...EMPTY, from: '2026-01-01', to: '2026-06-30' })

    expect(screen.getByText('Start date 2026-01-01 to 2026-06-30')).toBeInTheDocument()

    await person.click(
      screen.getByRole('button', { name: 'Remove the Start date 2026-01-01 to 2026-06-30 filter' }),
    )

    expect(setQuery).toHaveBeenCalledWith({ from: '', to: '' })
  })

  it('offers no chips and no clearing when nothing is applied', () => {
    renderToolbar()

    expect(screen.queryByText('Filtered by')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Clear all' })).not.toBeInTheDocument()
  })

  it('leaves a single chip to clear itself', () => {
    renderToolbar({ ...EMPTY, status: 'active' })

    expect(screen.getByRole('button', { name: /Remove the .* filter/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Clear all' })).not.toBeInTheDocument()
  })

  it('clears everything at once', async () => {
    const person = user()
    renderToolbar({ ...EMPTY, status: 'active', teamIds: ['team-1'] })

    await person.click(screen.getByRole('button', { name: 'Clear all' }))

    expect(clearFilters).toHaveBeenCalled()
  })

  it('has no axe violations with filters applied', async () => {
    const { container } = renderToolbar({ ...EMPTY, teamIds: ['team-1'] })
    expect(await axe(container)).toHaveNoViolations()
  })
})
