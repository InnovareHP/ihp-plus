'use client'

import { Button, Text } from '@mantine/core'
import { useId, useState } from 'react'
import classes from './post-card.module.css'

// Roughly seven lines on a phone; shorter posts never get a control they do not need.
const LONG_CHARACTERS = 320
const LONG_LINES = 7

/** A post's text, folded after a few lines when it is long so one notice never fills a phone. */
export function PostBody({ body }: { body: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const long = body.length > LONG_CHARACTERS || body.split('\n').length > LONG_LINES

  return (
    <div>
      <Text id={id} lh={1.6} className={classes.body} data-folded={(long && !open) || undefined}>
        {body}
      </Text>
      {long ? (
        <Button
          variant="subtle"
          size="compact-md"
          px={0}
          className={classes.more}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Show less' : 'Show more'}
        </Button>
      ) : null}
    </div>
  )
}
