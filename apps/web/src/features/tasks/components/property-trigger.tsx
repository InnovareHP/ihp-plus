import { Box, UnstyledButton } from '@mantine/core'
import { IconChevronDown } from '@tabler/icons-react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import classes from './task-properties.module.css'

export interface PropertyTriggerProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  /** Read out in full, so "Status: Backlog, change" says what the button does. */
  label: string
  children: ReactNode
}

/** A task property that opens a picker when tapped. */
export function PropertyTrigger({ label, children, className, ...props }: PropertyTriggerProps) {
  return (
    // The menu hands its own class to its target, so ours is merged rather than replaced.
    <UnstyledButton
      {...props}
      className={[classes.trigger, className ?? ''].join(' ')}
      aria-label={label}
    >
      <Box className={classes.triggerValue}>{children}</Box>
      <IconChevronDown size={14} className={classes.chevron} aria-hidden />
    </UnstyledButton>
  )
}
