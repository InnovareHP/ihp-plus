'use client'

import {
  Alert,
  Anchor,
  Badge,
  Button,
  Group,
  Loader,
  Paper,
  Select,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { shopOrderRoute } from '@/lib/routes'
import { decide, evidence, listResolutions, type Resolution } from '../resolutions'

function CaseCard({ claim, refresh }: { claim: Resolution; refresh: () => void }) {
  const [action, setAction] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function download(id: string) {
    setBusy(true)
    setError('')
    try {
      const file = await evidence(id)
      const bytes = Uint8Array.from(atob(file.data), (c) => c.charCodeAt(0))
      const link = document.createElement('a')
      link.href = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }))
      link.download = id + (file.mime === 'video/mp4' ? '.mp4' : '.jpg')
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    } catch {
      setError('Unable to download this attachment.')
    } finally {
      setBusy(false)
    }
  }

  async function save() {
    if (!action || !message.trim()) return
    setBusy(true)
    setError('')
    try {
      await decide(claim.id, claim.version, action, message)
      refresh()
    } catch {
      setError('Could not confirm this update. Refresh to check the latest claim before retrying.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Paper withBorder p="md" radius="md">
      <Stack gap="xs">
        <Group justify="space-between">
          <Anchor component={Link} href={shopOrderRoute(claim.order_id)}>
            Order #{claim.display_id}
          </Anchor>
          <Badge variant="light">{claim.status}</Badge>
        </Group>
        <Text size="sm" c="dimmed">
          {claim.email} · Claim {claim.id.slice(0, 8)}
        </Text>
        <Text fw={600}>
          {claim.issue} · {claim.quantity} × {claim.product}
        </Text>
        <Text size="sm">Requested remedy · {claim.preference}</Text>
        <Text size="sm" c={claim.flag.startsWith('Within') ? 'dimmed' : 'orange'}>
          {claim.flag}
        </Text>
        <details>
          <summary style={{ cursor: 'pointer' }}>
            Review evidence and history ({claim.history.length})
          </summary>
          <Stack mt="sm">
            {claim.history.map((entry, index) => (
              <Paper key={index} withBorder p="sm">
                <Text size="sm" fw={600}>
                  {entry.action} · {new Date(entry.at).toLocaleString()}
                </Text>
                <Text size="xs" c="dimmed">
                  {entry.actor}
                </Text>
                <Text style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                  {entry.message}
                </Text>
                <Group gap="xs">
                  {entry.files?.map((file, i) => (
                    <Button
                      key={file.id}
                      size="xs"
                      variant="light"
                      disabled={busy}
                      onClick={() => download(file.id)}
                    >
                      Download {file.mime === 'video/mp4' ? 'video' : 'photo'} {i + 1}
                    </Button>
                  ))}
                </Group>
              </Paper>
            ))}
            <Select
              label="Action"
              data={claim.options}
              value={action}
              onChange={(value) => {
                setAction(value)
                setMessage('')
              }}
            />
            {action && (
              <>
                <Textarea
                  required
                  autosize
                  minRows={3}
                  maxLength={2000}
                  label={action === 'Internal note' ? 'Private staff note' : 'Message to customer'}
                  description={
                    action.includes('refund approved')
                      ? 'Specify the amount and currency. Approval does not transfer funds.'
                      : action === 'Refund processed'
                        ? 'Confirm payment in the payment provider first. Include the amount and reference.'
                        : action === 'Replacement shipped'
                          ? 'Confirm dispatch first and include tracking details.'
                          : undefined
                  }
                  value={message}
                  onChange={(event) => setMessage(event.currentTarget.value)}
                />
                <Button loading={busy} disabled={!message.trim()} onClick={save}>
                  {action === 'Internal note'
                    ? 'Save private note'
                    : 'Record update and notify customer'}
                </Button>
              </>
            )}
            {error && <Alert color="red">{error}</Alert>}
          </Stack>
        </details>
      </Stack>
    </Paper>
  )
}

export function ResolutionCenter() {
  const [offset, setOffset] = useState(0)
  const [revision, setRevision] = useState(0)
  const [page, setPage] = useState<Awaited<ReturnType<typeof listResolutions>>>()
  const [error, setError] = useState(false)
  function load(next: number) {
    setPage(undefined)
    setError(false)
    setOffset(next)
    setRevision((n) => n + 1)
  }
  const refresh = () => load(offset)
  useEffect(() => {
    let current = true
    listResolutions(offset)
      .then((result) => {
        if (current) setPage(result)
      })
      .catch(() => {
        if (current) setError(true)
      })
    return () => {
      current = false
    }
  }, [offset, revision])

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={3}>Resolution Center</Title>
        <Button variant="default" onClick={refresh}>
          Refresh
        </Button>
      </Group>
      <Text size="sm" c="dimmed">
        Newest updates first. Process payments and shipments separately before recording completion.
      </Text>
      {error ? (
        <Alert color="red">Unable to load claims. Check the shop connection and refresh.</Alert>
      ) : !page ? (
        <Loader />
      ) : !page.claims.length ? (
        <Text>No claims on this page.</Text>
      ) : (
        page.claims.map((claim) => <CaseCard key={claim.id} claim={claim} refresh={refresh} />)
      )}
      <Group>
        {offset > 0 && (
          <Button variant="default" onClick={() => load(offset - 20)}>
            Previous
          </Button>
        )}
        {page?.more && (
          <Button variant="default" onClick={() => load(offset + 20)}>
            Next
          </Button>
        )}
      </Group>
    </Stack>
  )
}
