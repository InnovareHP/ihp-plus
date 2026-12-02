'use client'

import { Button, Group } from '@mantine/core'
import classes from './stage-chips.module.css'

export interface StageChip {
  id: string
  name: string
  count: number
}

export interface StageChipsProps {
  stages: readonly StageChip[]
  activeId: string | undefined
  onPick: (id: string) => void
}

/** A phone's map of the board: every stage with its count, one tap from its column. */
export function StageChips({ stages, activeId, onPick }: StageChipsProps) {
  return (
    <Group
      component="nav"
      aria-label="Stages"
      gap="xs"
      mb="sm"
      wrap="nowrap"
      className={classes.row}
      hiddenFrom="sm"
    >
      {stages.map((stage) => {
        const active = stage.id === activeId
        return (
          <Button
            key={stage.id}
            size="sm"
            radius="xl"
            h={40}
            flex="none"
            variant={active ? 'filled' : 'default'}
            aria-current={active ? 'true' : undefined}
            onClick={() => onPick(stage.id)}
          >
            {stage.name} · {stage.count}
          </Button>
        )
      })}
    </Group>
  )
}
