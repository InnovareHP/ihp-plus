import { List, Text, ThemeIcon } from '@mantine/core'
import { IconAlertTriangle, IconCheck, IconInfoCircle } from '@tabler/icons-react'
import type { CheckStatus, RequirementCheck } from '../requirements'

export interface RequirementChecklistProps {
  checks: RequirementCheck[]
  /** Names the list for a screen reader, e.g. "ABC Prints requirements". */
  label: string
}

// Each status says its word as well as its icon, so nothing rests on colour alone.
const LOOK: Record<CheckStatus, { word: string; color: string; icon: typeof IconCheck }> = {
  ok: { word: 'Meets', color: 'green', icon: IconCheck },
  warn: { word: 'Check', color: 'yellow', icon: IconAlertTriangle },
  info: { word: 'Note', color: 'gray', icon: IconInfoCircle },
}

export function RequirementChecklist({ checks, label }: RequirementChecklistProps) {
  if (!checks.length) {
    return <Text size="sm">This supplier has no order requirements set.</Text>
  }
  return (
    <List spacing="xs" size="sm" center aria-label={label}>
      {checks.map((check) => {
        const look = LOOK[check.status]
        const Icon = look.icon
        return (
          <List.Item
            key={check.label}
            icon={
              <ThemeIcon variant="light" color={look.color} size={24} radius="xl">
                <Icon size={14} aria-hidden />
              </ThemeIcon>
            }
          >
            <Text span size="sm" fw={600}>
              {look.word} · {check.label}:
            </Text>{' '}
            <Text span size="sm">
              {check.detail}
            </Text>
          </List.Item>
        )
      })}
    </List>
  )
}
