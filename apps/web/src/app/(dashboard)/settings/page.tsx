import { Avatar, Card, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core'
import type { Metadata } from 'next'
import { PageShell } from '@/components/page-shell'
import { PageHeader } from '@/components/page-header'
import { ContactDetailsForm } from '@/features/settings/components/contact-details-form'
import { ProfileRow } from '@/features/settings/components/profile-row'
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
              <ProfileRow label="Legal name" value={user.name} />
              <ProfileRow label="Email" value={user.email} />
              <ProfileRow label="Date of birth" value={date(profile.dateOfBirth)} />
            </Stack>
          </Card>

          <Card component="section" p={{ base: 'md', sm: 'lg' }}>
            <Title order={2} size="h5" mb="sm">
              Your role
            </Title>
            <Stack component="dl" gap="xs" m={0}>
              <ProfileRow label="Position" value={text(profile.jobTitle)} />
              <ProfileRow label="Department" value={membership.team?.name ?? 'Not provided'} />
              <ProfileRow label="Employment type" value={text(profile.employmentType)} />
              <ProfileRow label="Employment status" value={text(profile.employmentStatus)} />
              <ProfileRow label="Start date" value={date(profile.startDate)} />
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
