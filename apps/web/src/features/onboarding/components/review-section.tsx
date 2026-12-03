import { Box, Button, Group, Paper, Stack, Text, Title } from '@mantine/core'
import touch from '@/components/touch-target.module.css'
import classes from './review-section.module.css'

interface ReviewSectionProps {
  title: string
  editLabel: string
  onEdit: () => void
  rows: readonly { label: string; value: string }[]
}

export function ReviewSection({ title, editLabel, onEdit, rows }: ReviewSectionProps) {
  return (
    <Paper withBorder radius="md" p="md">
      <Group justify="space-between" align="center" mb="sm">
        <Title order={3} size="h6">
          {title}
        </Title>
        <Button
          variant="subtle"
          size="compact-sm"
          className={touch.target}
          onClick={onEdit}
          aria-label={editLabel}
        >
          Edit
        </Button>
      </Group>
      <Stack component="dl" gap="sm" m={0}>
        {rows.map((row) => (
          <Box key={row.label} className={classes.row}>
            <Text component="dt" size="sm" c="dimmed">
              {row.label}
            </Text>
            <Text component="dd" size="sm" m={0} className={classes.value}>
              {row.value}
            </Text>
          </Box>
        ))}
      </Stack>
    </Paper>
  )
}
