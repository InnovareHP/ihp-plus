'use client'

import { Box, Button } from '@mantine/core'
import { useEffect, useState } from 'react'
import classes from './apply-bar.module.css'

export interface ApplyBarProps {
  /** The id of the form's section, which the bar jumps to and hides beside. */
  targetId: string
}

/** A phone's way to the form, which otherwise waits under the whole description. */
export function ApplyBar({ targetId }: ApplyBarProps) {
  const [formInView, setFormInView] = useState(false)

  // Watches the browser's viewport, so the bar steps aside once the form itself is on screen.
  useEffect(() => {
    const target = document.getElementById(targetId)
    if (!target || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) =>
      setFormInView(Boolean(entry?.isIntersecting)),
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [targetId])

  return (
    // The form ends the page, so the bar is always tucked away by the time the last lines show.
    <Box
      className={classes.bar}
      hiddenFrom="sm"
      data-hidden={formInView || undefined}
      aria-hidden={formInView || undefined}
    >
      <Button
        component="a"
        href={`#${targetId}`}
        size="md"
        h={44}
        fullWidth
        tabIndex={formInView ? -1 : undefined}
      >
        Apply now
      </Button>
    </Box>
  )
}
