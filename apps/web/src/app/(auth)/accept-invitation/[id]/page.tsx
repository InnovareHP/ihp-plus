import { db } from '@ihp/db'
import { Alert, Stack, Text, Title } from '@mantine/core'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { EmailText } from '@/components/email-text'
import { LinkAnchor } from '@/components/link-anchor'
import { InvitationSignupForm } from '@/features/auth/components/invitation-signup-form'
import { AcceptInvitationForm } from '@/features/organization/components/accept-invitation-form'
import { getSession } from '@/lib/auth-guard'
import { invitationRoute, routes } from '@/lib/routes'

export const metadata: Metadata = { title: 'Accept invitation' }

const expires = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

// The clock read lives outside the component: rendering has to stay pure.
async function readInvitation(id: string) {
  const invitation = await db.invitation.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      teamId: true,
      expiresAt: true,
      organization: { select: { name: true } },
      user: { select: { name: true } },
    },
  })
  if (!invitation) return null

  const team = invitation.teamId
    ? await db.team.findUnique({ where: { id: invitation.teamId }, select: { name: true } })
    : null

  return { ...invitation, team, expired: invitation.expiresAt.getTime() < Date.now() }
}

export default async function AcceptInvitationPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const invitation = await readInvitation(id)

  if (!invitation) {
    return (
      <Outcome title="This invitation could not be found">
        The link may have been mistyped or the invitation was cancelled. Ask whoever invited you to
        send a new one.
      </Outcome>
    )
  }

  if (invitation.status !== 'pending') {
    return (
      <Outcome title="This invitation is no longer open">
        It has already been {invitation.status === 'accepted' ? 'accepted' : 'closed'}. Sign in, or
        ask for a fresh invitation.
      </Outcome>
    )
  }

  if (invitation.expired) {
    return (
      <Outcome title="This invitation has expired">
        It lapsed on {expires.format(invitation.expiresAt)}. Ask {invitation.user.name} to resend
        it.
      </Outcome>
    )
  }

  const session = await getSession()

  return (
    <Stack gap="md">
      <Title order={1} size="h2">
        Join {invitation.organization.name}
      </Title>
      <Text fz={{ base: 'md', sm: 'sm' }} c="dimmed">
        {invitation.user.name} invited{' '}
        <strong>
          <EmailText email={invitation.email} />
        </strong>{' '}
        to join as a {invitation.role ?? 'member'}
        {invitation.team ? ` in ${invitation.team.name}` : ''}. The invitation is open until{' '}
        {expires.format(invitation.expiresAt)}.
      </Text>

      {!session ? (
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Set a password to create your account. We confirm the address before you come back here.
          </Text>

          <InvitationSignupForm invitationId={invitation.id} email={invitation.email} />

          <Text size="sm" c="dimmed">
            Already have an account?{' '}
            <LinkAnchor
              href={`${routes.login}?next=${encodeURIComponent(invitationRoute(invitation.id))}`}
              inherit
            >
              Sign in
            </LinkAnchor>{' '}
            and you land back here.
          </Text>
        </Stack>
      ) : session.user.email.toLowerCase() !== invitation.email.toLowerCase() ? (
        <Alert role="alert" color="yellow" variant="light" title="Signed in as someone else">
          <Text fz={{ base: 'md', sm: 'sm' }}>
            This invitation is for <EmailText email={invitation.email} />, but you are signed in as{' '}
            <EmailText email={session.user.email} />. Sign out and sign back in with the invited
            address.
          </Text>
        </Alert>
      ) : (
        <AcceptInvitationForm
          invitationId={invitation.id}
          organizationName={invitation.organization.name}
        />
      )}
    </Stack>
  )
}

function Outcome({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap="md">
      <Title order={1} size="h2">
        {title}
      </Title>
      <Text fz={{ base: 'md', sm: 'sm' }} c="dimmed">
        {children}
      </Text>
      <LinkAnchor
        href={routes.login}
        fz={{ base: 'md', sm: 'sm' }}
        w="fit-content"
        py={{ base: 10, sm: 0 }}
      >
        Go to sign in
      </LinkAnchor>
    </Stack>
  )
}
