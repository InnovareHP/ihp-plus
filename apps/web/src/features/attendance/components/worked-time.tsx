import { SimpleGrid, Stack, Text } from '@mantine/core'

export interface WorkedTimeProps {
  daysWorked: number
  hoursWorked: number
}

const hours = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

/** Days and hours as the timesheet counted them, shown and never typed. */
export function WorkedTime({ daysWorked, hoursWorked }: WorkedTimeProps) {
  return (
    // The two figures read like the app's stat tiles, so a phone splits its width between them.
    <SimpleGrid cols={2} spacing="xl" component="dl" m={0} w={{ base: '100%', sm: 'fit-content' }}>
      <Stack gap={0}>
        <Text component="dt" size="sm" c="dimmed">
          Days worked
        </Text>
        <Text component="dd" m={0} fw={600} size="xl" lh={1.2}>
          {daysWorked}
        </Text>
      </Stack>
      <Stack gap={0}>
        <Text component="dt" size="sm" c="dimmed">
          Hours worked
        </Text>
        <Text component="dd" m={0} fw={600} size="xl" lh={1.2}>
          {hours.format(hoursWorked)}
        </Text>
      </Stack>
    </SimpleGrid>
  )
}
