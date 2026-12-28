'use client'

import { Anchor } from '@mantine/core'
import { IconChevronLeft } from '@tabler/icons-react'
import Link from 'next/link'
import classes from './page-breadcrumbs.module.css'

export interface PageBackLinkProps {
  label: string
  href: string
}

// A client leaf: Mantine's component={Link} cannot cross the RSC boundary.
export function PageBackLink({ label, href }: PageBackLinkProps) {
  return (
    <Anchor component={Link} href={href} size="sm" c="dimmed" className={classes.back}>
      <IconChevronLeft size={16} aria-hidden />
      {label}
    </Anchor>
  )
}
