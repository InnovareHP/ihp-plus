'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Anchor,
  Box,
  Button,
  Card,
  FileInput,
  Group,
  Radio,
  Stack,
  Text,
} from '@mantine/core'
import { IconCircleCheck, IconPaperclip } from '@tabler/icons-react'
import { Controller, useForm } from 'react-hook-form'
import { FormError } from '@/components/form-error'
import { announceSuccess } from '@/lib/announce'
import {
  applyLetterheadSchema,
  LETTERHEAD_ACCEPT,
  letterheadFileProblem,
  type ApplyLetterheadInput,
  type ApplyLetterheadValues,
} from '../schema'
import { useApplyLetterhead } from '../use-apply-letterhead'
import { downloadFile } from '@/lib/download'
import { LETTERHEAD_CHOICES } from '../utils/letterhead-templates'
import classes from './letterhead-form.module.css'

const SHELVES = [
  { group: 'company', label: 'Company' },
  { group: 'simple', label: 'Simple' },
] as const

const megabytes = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })

function fileSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${megabytes.format(bytes / (1024 * 1024))} MB`
}

/** Pick a file and a letterhead; the stamped copy downloads, and the original is left alone. */
export function LetterheadForm() {
  const apply = useApplyLetterhead()
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplyLetterheadInput, unknown, ApplyLetterheadValues>({
    resolver: zodResolver(applyLetterheadSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: { template: 'official', file: null },
  })

  async function submit(values: ApplyLetterheadValues) {
    try {
      const stamped = await apply.mutateAsync(values)
      downloadFile(stamped)
      announceSuccess(`Letterhead added — ${stamped.fileName} is downloading.`)
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'Could not add the letterhead.',
      })
    }
  }

  const stamped = apply.data

  return (
    <Card withBorder p={{ base: 'md', sm: 'lg' }} maw={640}>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <Stack gap="md">
          <FormError message={errors.root?.message} title="Could not add the letterhead" />

          <Controller
            control={control}
            name="file"
            render={({ field }) => (
              <FileInput
                label="File"
                description="PDF or Word (.docx), up to 25 MB."
                placeholder="Choose a PDF or Word file"
                accept={LETTERHEAD_ACCEPT}
                leftSection={<IconPaperclip size={20} aria-hidden />}
                classNames={{ input: classes.drop }}
                valueComponent={({ value }) =>
                  value instanceof File ? (
                    <Text span inherit truncate>
                      {value.name}{' '}
                      <Text span c="dimmed" fz="sm">
                        · {fileSize(value.size)}
                      </Text>
                    </Text>
                  ) : null
                }
                value={field.value}
                onChange={(file) => field.onChange(file)}
                onBlur={field.onBlur}
                // FileInput renders a button, which may not carry aria-required.
                required
                clearable
                error={
                  errors.file?.message ??
                  (field.value ? letterheadFileProblem(field.value) : undefined)
                }
                errorProps={{ role: 'alert' }}
              />
            )}
          />

          <Controller
            control={control}
            name="template"
            render={({ field }) => (
              <Radio.Group
                label="Letterhead"
                description={
                  <Box component="span" visibleFrom="sm">
                    Pages shrink to fit between the header and footer.
                  </Box>
                }
                value={field.value}
                onChange={field.onChange}
                required
              >
                <Stack gap="md" mt="xs">
                  {SHELVES.map((shelf) => (
                    <Stack key={shelf.group} gap="xs">
                      <Text size="xs" fw={600} c="dimmed" tt="uppercase" aria-hidden>
                        {shelf.label}
                      </Text>
                      {LETTERHEAD_CHOICES.filter((choice) => choice.group === shelf.group).map(
                        (choice) => (
                          <Radio.Card
                            key={choice.value}
                            value={choice.value}
                            radius="md"
                            className={classes.choice}
                          >
                            <Group wrap="nowrap" align="flex-start" gap="sm">
                              <Radio.Indicator mt={3} />
                              <div>
                                <Text fw={600} fz={{ base: 'md', sm: 'sm' }}>
                                  {choice.name}
                                </Text>
                                <Text size="sm" c="dimmed">
                                  {choice.detail}
                                </Text>
                              </div>
                            </Group>
                          </Radio.Card>
                        ),
                      )}
                    </Stack>
                  ))}
                </Stack>
              </Radio.Group>
            )}
          />

          {stamped && !apply.isPending ? (
            <Alert
              color="teal"
              variant="light"
              icon={<IconCircleCheck size={18} aria-hidden />}
              title="Letterhead added"
            >
              <Text size="sm">
                {stamped.fileName} downloaded.{' '}
                <Anchor
                  component="button"
                  type="button"
                  size="sm"
                  onClick={() => downloadFile(stamped)}
                >
                  Download it again
                </Anchor>
              </Text>
            </Alert>
          ) : null}

          <Stack gap={4} align="flex-end">
            <Button type="submit" loading={isSubmitting} w={{ base: '100%', sm: 'auto' }}>
              {isSubmitting ? 'Adding letterhead…' : 'Add letterhead and download'}
            </Button>
            <Text size="sm" c="dimmed" w="100%" className={classes.note}>
              You get a copy; your original isn&apos;t changed.
            </Text>
          </Stack>
        </Stack>
      </form>
    </Card>
  )
}
