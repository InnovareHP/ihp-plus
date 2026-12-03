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
        <Anchor href={`mailto:${application.email}`} inherit>
          {application.email}
        </Anchor>
      ),
    },
    {
      label: 'Phone',
      value: application.phone ? (
        <Anchor href={`tel:${application.phone}`} inherit>
          {application.phone}
        </Anchor>
      ) : (
        <Text component="span" fz="inherit" c="dimmed">
          Not given
        </Text>
      ),
    },
    {
      label: 'Applied for',
      value: (
        <Anchor component={Link} href={postingRoute(application.postingId)} inherit>
          {application.postingTitle}
        </Anchor>
      ),
    },
    { label: 'Applied', value: describeMoment(application.createdAt) },
  ]

  return (
    // A label column and a value column, so a long value wraps beside its label, not under it.
    <Box component="dl" className={classes.rows}>
      {rows.map((row) => (
        <Fragment key={row.label}>
          <Text component="dt" size="sm" c="dimmed">
            {row.label}
          </Text>
          {/* The value is what a phone came for, so it reads at body size there. */}
          <Text component="dd" fz={{ base: 'md', sm: 'sm' }}>
            {row.value}
          </Text>
        </Fragment>
      ))}
    </Box>
  )
}
