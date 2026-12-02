'use client'

import { Anchor, Box, Text } from '@mantine/core'
import { Fragment } from 'react'
import Link from 'next/link'
import { describeMoment } from '@/lib/relative-time'
import { postingRoute } from '@/lib/routes'
import type { ApplicationSummary } from '../schema'
import classes from './applicant-contact.module.css'

export function ApplicantContact({ application }: { application: ApplicationSummary }) {
  const rows = [
    {
      label: 'Email',
      value: (
        <Anchor href={`mailto:${application.email}`} size="sm">
          {application.email}
        </Anchor>
      ),
    },
    {
      label: 'Phone',
      value: application.phone ? (
        <Anchor href={`tel:${application.phone}`} size="sm">
          {application.phone}
        </Anchor>
      ) : (
        <Text size="sm" c="dimmed">
          Not given
        </Text>
      ),
    },
    {
      label: 'Applied for',
      value: (
        <Anchor component={Link} href={postingRoute(application.postingId)} size="sm">
          {application.postingTitle}
        </Anchor>
      ),
    },
    { label: 'Applied', value: <Text size="sm">{describeMoment(application.createdAt)}</Text> },
  ]

  return (
    // A label column and a value column, so a long value wraps beside its label, not under it.
    <Box component="dl" className={classes.rows}>
      {rows.map((row) => (
        <Fragment key={row.label}>
          <Text component="dt" size="sm" c="dimmed">
            {row.label}
          </Text>
          <Text component="dd" size="sm">
            {row.value}
          </Text>
        </Fragment>
      ))}
    </Box>
  )
}
