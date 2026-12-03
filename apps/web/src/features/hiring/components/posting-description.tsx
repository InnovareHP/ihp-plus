import { Typography } from '@mantine/core'
import classes from './posting-description.module.css'

// The HTML arrives already sanitized by the public service, which is what makes rendering it safe.
export function PostingDescription({ html }: { html: string }) {
  return (
    <Typography maw="70ch" className={classes.body} dangerouslySetInnerHTML={{ __html: html }} />
  )
}
