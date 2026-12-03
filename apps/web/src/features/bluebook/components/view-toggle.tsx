import { SegmentedControl } from '@mantine/core'
import type { BLUEBOOK_VIEWS } from '../schema'

type BluebookView = (typeof BLUEBOOK_VIEWS)[number]

/** Current or archived documents; one control the page places by screen size. */
export function ViewToggle({
  value,
  onChange,
}: {
  value: BluebookView
  onChange: (value: BluebookView) => void
}) {
  return (
    <SegmentedControl
      aria-label="Which documents to show"
      value={value}
      onChange={(next) => onChange(next as BluebookView)}
      data={[
        { value: 'active', label: 'Current' },
        { value: 'archived', label: 'Archived' },
      ]}
    />
  )
}
