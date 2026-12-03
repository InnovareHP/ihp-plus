import { Box, Text } from '@mantine/core'
import {
  EMPLOYMENT_TYPE_LABELS,
  salaryLabel,
  WORKPLACE_LABELS,
  type EmploymentType,
  type SalaryPeriod,
  type Workplace,
} from '../schema'
import classes from './posting-facts.module.css'

export interface PostingFactsProps {
  teamName: string | undefined
  employmentType: EmploymentType
  workplace: Workplace
  location: string
  salaryMin: number | undefined
  salaryMax: number | undefined
  salaryCurrency: string
  salaryPeriod: SalaryPeriod
  /** Shown only while the role takes applications. */
  closesOn?: string
}

/** The facts an applicant decides on, as labelled lines rather than a row of badges. */
export function PostingFacts({ closesOn, ...props }: PostingFactsProps) {
  const pay = salaryLabel(props)
  const facts: [string, string][] = [
    ['Job type', EMPLOYMENT_TYPE_LABELS[props.employmentType]],
    ['Workplace', WORKPLACE_LABELS[props.workplace]],
  ]
  if (props.location) facts.push(['Location', props.location])
  if (pay) facts.push(['Pay', pay])
  if (props.teamName) facts.push(['Department', props.teamName])
  if (closesOn) facts.push(['Applications close', closesOn])

  return (
    <Box component="dl" className={classes.facts}>
      {facts.map(([label, value]) => (
        <div key={label} className={classes.fact}>
          <Text component="dt" size="sm" c="dimmed">
            {label}
          </Text>
          <Text component="dd" fw={500}>
            {value}
          </Text>
        </div>
      ))}
    </Box>
  )
}
