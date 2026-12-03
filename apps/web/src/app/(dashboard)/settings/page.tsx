import { Avatar, Card, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { PageShell } from '@/components/page-shell'
import { PageHeader } from '@/components/page-header'
import { ContactDetailsForm } from '@/features/settings/components/contact-details-form'
import { membershipOf, requireOnboarded } from '@/lib/auth-guard'
import { profilePhotoUrl } from '@/lib/profile-photo'

export const metadata: Metadata = { title: 'Settings' }

const dateOnly = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })

function text(value: string | null) {
  return value ?? 'Not provided'
}

function date(value: Date | null) {
  return value ? dateOnly.format(value) : 'Not provided'
}

export default async function SettingsPage() {
  const { user, profile } = await requireOnboarded()
  const membership = membershipOf(profile)
  const photoUrl = profilePhotoUrl(user.id, profile.photoKey)

  return (
    <PageShell>
      <PageHeader
        title="Settings"
        description="Keep how colleagues reach you up to date. Your legal name, role and department come from People & Culture."
      />

      <Card p={{ base: 'md', sm: 'lg' }}>
        <Group gap="lg" align="center" wrap="nowrap">
          {/* A phone shows the photo once, in the form below where it is changed. */}
          <Avatar src={photoUrl} alt="" size={72} radius="md" color="brand" visibleFrom="sm">
            {initials(user.name)}
          </Avatar>
          <Stack gap={2}>
            <Text size="sm" c="dimmed">
              IHP company ID
            </Text>
            <Text size="xl" ff="monospace" fw={600}>
              {profile.ihpId ?? 'Not issued'}
            </Text>
            <Text fz={{ base: 'sm', sm: 'xs' }} c="dimmed">
              This photo and ID are what your company ID card is printed from.
            </Text>
          </Stack>
        </Group>
      </Card>

      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md">
        <Card component="section" p={{ base: 'md', sm: 'lg' }} aria-labelledby="contact-heading">
          <Title order={2} size="h5" mb="sm" id="contact-heading">
            Contact details
          </Title>
          <ContactDetailsForm
            defaultValues={{
              preferredName: profile.preferredName ?? '',
              phone: profile.phone ?? '',
              photoKey: profile.photoKey ?? '',
            }}
            initialPhotoUrl={photoUrl}
            initials={initials(user.name)}
          />
        </Card>

        <Stack gap="md">
          <Card component="section" p={{ base: 'md', sm: 'lg' }}>
            <Title order={2} size="h5" mb="sm">
              About you
            </Title>
            <Stack component="dl" gap="xs" m={0}>
              <Row label="Legal name" value={user.name} />
              <Row label="Email" value={user.email} />
              <Row label="Date of birth" value={date(profile.dateOfBirth)} />
            </Stack>
          </Card>

          <Card component="section" p={{ base: 'md', sm: 'lg' }}>
            <Title order={2} size="h5" mb="sm">
              Your role
            </Title>
            <Stack component="dl" gap="xs" m={0}>
              <Row label="Position" value={text(profile.jobTitle)} />
              <Row label="Department" value={membership.team?.name ?? 'Not provided'} />
              <Row label="Employment type" value={text(profile.employmentType)} />
              <Row label="Employment status" value={text(profile.employmentStatus)} />
              <Row label="Start date" value={date(profile.startDate)} />
            </Stack>
            <Text fz={{ base: 'sm', sm: 'xs' }} c="dimmed" mt="sm">
              Email People &amp; Culture to correct anything in this section.
            </Text>
          </Card>
        </Stack>
      </SimpleGrid>
    </PageShell>
  )
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    // Label left, value right, the same as the dashboard's profile card.
    <Group justify="space-between" align="baseline" wrap="nowrap" gap="md">
      <Text component="dt" size="sm" c="dimmed" style={{ flexShrink: 0 }}>
        {label}
      </Text>
      {/* An email or a department name has no break point, so it may break anywhere at 320px. */}
      <Text
        component="dd"
        fz={{ base: 'md', sm: 'sm' }}
        fw={500}
        ta="right"
        m={0}
        style={{ overflowWrap: 'anywhere' }}
        miw={0}
      >
        {value}
      </Text>
    </Group>
  )
}
