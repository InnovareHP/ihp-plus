import { Avatar, Badge, Box, Card, Group, Stack, Text } from '@mantine/core'
import { IconMail, IconPhone } from '@tabler/icons-react'
import { initialsOf, type PersonRow } from '../schema'
import classes from './person-card.module.css'

export function PersonCard({ person }: { person: PersonRow }) {
  return (
    <Card component="article" padding="md" radius="lg" withBorder>
      <Stack gap="md">
        <Group gap="md" wrap="nowrap" align="center">
          <Avatar
            src={person.photoUrl || undefined}
            size={56}
            radius="xl"
            color="brand"
            variant="light"
            alt=""
          >
            {initialsOf(person.name)}
          </Avatar>
          <Stack gap={4} miw={0}>
            <Group gap={6} wrap="nowrap">
              <Text fw={600} lineClamp={1} miw={0}>
                {person.name}
              </Text>
              {person.isLead ? (
                <Badge size="xs" variant="light" flex="none">
                  Lead
                </Badge>
              ) : null}
            </Group>
            <Text size="sm" c="dimmed" lineClamp={2}>
              {person.jobTitle || 'No job title'}
            </Text>
            <Badge
              variant="default"
              size="sm"
              radius="sm"
              tt="none"
              fw={500}
              maw="100%"
              w="fit-content"
            >
              {person.department || 'No department'}
            </Badge>
          </Stack>
        </Group>

        {/* Each way to reach someone is a whole-width row, so a thumb hits it without aiming. */}
        <Box className={classes.contacts}>
          {/* mailto rather than plain text: a directory is for getting in touch. */}
          <a href={`mailto:${person.email}`} className={classes.contact} title={person.email}>
            <span className={classes.icon} aria-hidden>
              <IconMail size={16} />
            </span>
            <span className={classes.email}>{person.email}</span>
          </a>
          {person.phone ? (
            <a href={`tel:${person.phone.replace(/[^\d+]/g, '')}`} className={classes.contact}>
              <span className={classes.icon} aria-hidden>
                <IconPhone size={16} />
              </span>
              <span>{person.phone}</span>
            </a>
          ) : (
            <div className={classes.contact} data-empty>
              <span className={classes.icon} aria-hidden>
                <IconPhone size={16} />
              </span>
              <Text span size="sm" c="dimmed">
                No phone
              </Text>
            </div>
          )}
        </Box>

        {person.ihpId ? (
          <Text size="xs" c="dimmed" ff="monospace">
            {person.ihpId}
          </Text>
        ) : null}
      </Stack>
    </Card>
  )
}
