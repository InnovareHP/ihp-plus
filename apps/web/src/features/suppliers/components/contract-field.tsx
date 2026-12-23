'use client'

import { Anchor, Button, FileInput, Group, Input, Loader, Stack, Text } from '@mantine/core'
import { IconFileText, IconPaperclip } from '@tabler/icons-react'
import type { UseMutationResult } from '@tanstack/react-query'
import { supplierContractUrl } from '@/lib/routes'
import { CONTRACT_TYPES } from '../schema'

export interface ContractFieldProps {
  contractId: string
  name: string
  onChange: (contract: { id: string; name: string }) => void
  upload: UseMutationResult<{ id: string; name: string }, Error, File>
}

// Uploads the moment a file is picked, so saving the supplier only stores the link.
export function ContractField({ contractId, name, onChange, upload }: ContractFieldProps) {
  if (contractId && !upload.isPending) {
    return (
      <Input.Wrapper label="Contract" description="Only admins can open it.">
        <Group gap="sm" mt={4} wrap="nowrap">
          <IconFileText size={18} aria-hidden />
          <Anchor
            href={supplierContractUrl(contractId)}
            target="_blank"
            rel="noreferrer"
            size="sm"
            truncate="end"
            miw={0}
          >
            {name || 'Contract'}
          </Anchor>
          <Button
            variant="subtle"
            color="red"
            size="compact-sm"
            ml="auto"
            aria-label={`Remove contract ${name || ''}`.trim()}
            onClick={() => {
              upload.reset()
              onChange({ id: '', name: '' })
            }}
          >
            Remove
          </Button>
        </Group>
      </Input.Wrapper>
    )
  }

  return (
    <Stack gap={4}>
      <FileInput
        label="Contract"
        description="A PDF, PNG or JPEG, up to 10 MB."
        placeholder="Choose a file"
        accept={CONTRACT_TYPES}
        disabled={upload.isPending}
        leftSection={<IconPaperclip size={16} aria-hidden />}
        rightSection={upload.isPending ? <Loader size="xs" aria-hidden /> : undefined}
        value={upload.isPending ? (upload.variables ?? null) : null}
        onChange={(file) => {
          if (file) upload.mutate(file, { onSuccess: onChange })
        }}
        error={upload.error?.message}
        errorProps={{ role: 'alert' }}
      />
      <Text size="sm" c="dimmed" aria-live="polite">
        {upload.isPending ? 'Uploading…' : ''}
      </Text>
    </Stack>
  )
}
