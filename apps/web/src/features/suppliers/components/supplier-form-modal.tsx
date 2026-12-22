'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import {
  Button,
  Checkbox,
  Divider,
  Fieldset,
  Group,
  Modal,
  Stack,
  Switch,
  TagsInput,
  Textarea,
  TextInput,
} from '@mantine/core'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { DialogActions } from '@/components/dialog-actions'
import { FieldRow } from '@/components/field-row'
import { FormError } from '@/components/form-error'
import {
  FILE_TYPES,
  formValuesOf,
  NEW_SUPPLIER,
  PRINT_METHODS,
  supplierFormSchema,
  type Supplier,
  type SupplierFormValues,
} from '../schema'
import { useSaveSupplier, useUploadContract } from '../use-suppliers'
import { ContractField } from './contract-field'
import { CountInput } from './count-input'
import { LocationField } from './location-field'

export interface SupplierFormModalProps {
  /** Absent adds a supplier; present edits that one. */
  supplier?: Supplier
  onClose: () => void
}

export function SupplierFormModal({ supplier, onClose }: SupplierFormModalProps) {
  const save = useSaveSupplier()
  const upload = useUploadContract()
  const {
    control,
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: supplier ? formValuesOf(supplier) : NEW_SUPPLIER,
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })
  const [contractId, contractName] = useWatch({
    control,
    name: ['contract_id', 'contract_name'],
  })

  async function submit(values: SupplierFormValues) {
    try {
      await save.mutateAsync({ id: supplier?.id ?? null, values })
      onClose()
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'Could not save the supplier.',
      })
    }
  }

  return (
    <Modal
      opened
      onClose={onClose}
      title={supplier ? `Edit ${supplier.name}` : 'New supplier'}
      size="lg"
      centered
    >
      <form onSubmit={handleSubmit(submit)} noValidate aria-label="Supplier details">
        <Stack gap="md">
          <FormError message={errors.root?.message} title="Supplier not saved" />

          <Fieldset legend="Supplier" variant="unstyled">
            <Stack gap="sm">
              <TextInput
                label="Supplier name"
                required
                aria-required="true"
                autoComplete="organization"
                error={errors.name?.message}
                errorProps={{ role: 'alert' }}
                {...register('name')}
              />
              <LocationField control={control} />
              <FieldRow>
                <TextInput
                  label="Contact person"
                  required
                  aria-required="true"
                  autoComplete="name"
                  error={errors.contact_name?.message}
                  errorProps={{ role: 'alert' }}
                  {...register('contact_name')}
                />
                <TextInput
                  label="Phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  error={errors.phone?.message}
                  errorProps={{ role: 'alert' }}
                  {...register('phone')}
                />
              </FieldRow>
              <TextInput
                label="Order email"
                description="Order summaries are sent here."
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                aria-required="true"
                error={errors.email?.message}
                errorProps={{ role: 'alert' }}
                {...register('email')}
              />
              <Controller
                control={control}
                name="cc_emails"
                render={({ field, fieldState }) => (
                  <TagsInput
                    label="CC emails"
                    description="Copied on every order email. Press Enter after each one."
                    placeholder="name@supplier.com"
                    maxTags={10}
                    splitChars={[',', ' ', ';']}
                    clearable
                    value={field.value}
                    onChange={(emails) => field.onChange(emails.map((e) => e.trim().toLowerCase()))}
                    onBlur={field.onBlur}
                    error={
                      fieldState.error?.message ??
                      errors.cc_emails?.find?.((e) => e?.message)?.message
                    }
                    errorProps={{ role: 'alert' }}
                  />
                )}
              />
            </Stack>
          </Fieldset>

          <Divider />

          <Fieldset legend="Order requirements" variant="unstyled">
            <Stack gap="sm">
              <FieldRow>
                <CountInput control={control} name="min_quantity" label="Minimum" suffix=" pcs" />
                <CountInput
                  control={control}
                  name="lead_time_days"
                  label="Lead time"
                  suffix=" days"
                />
                <CountInput control={control} name="min_dpi" label="Resolution" suffix=" dpi" />
              </FieldRow>
              <Controller
                control={control}
                name="file_types"
                render={({ field }) => (
                  <Checkbox.Group
                    label="Design files they accept"
                    value={field.value}
                    onChange={field.onChange}
                  >
                    <Group gap="md" mt={6}>
                      {FILE_TYPES.map((type) => (
                        <Checkbox key={type} value={type} label={type} />
                      ))}
                    </Group>
                  </Checkbox.Group>
                )}
              />
              <Controller
                control={control}
                name="print_methods"
                render={({ field }) => (
                  <Checkbox.Group
                    label="Print methods they do"
                    value={field.value}
                    onChange={field.onChange}
                  >
                    <Group gap="md" mt={6}>
                      {PRINT_METHODS.map((method) => (
                        <Checkbox key={method} value={method} label={method} />
                      ))}
                    </Group>
                  </Checkbox.Group>
                )}
              />
            </Stack>
          </Fieldset>

          <Divider />

          <Fieldset legend="Contract" variant="unstyled">
            <Stack gap="sm">
              <ContractField
                contractId={contractId}
                name={contractName}
                upload={upload}
                onChange={({ id, name }) => {
                  setValue('contract_id', id, { shouldDirty: true })
                  setValue('contract_name', name, { shouldDirty: true })
                }}
              />
              <FieldRow>
                <TextInput
                  type="date"
                  label="Starts"
                  error={errors.contract_start?.message}
                  errorProps={{ role: 'alert' }}
                  {...register('contract_start')}
                />
                <TextInput
                  type="date"
                  label="Ends"
                  error={errors.contract_end?.message}
                  errorProps={{ role: 'alert' }}
                  {...register('contract_end')}
                />
              </FieldRow>
            </Stack>
          </Fieldset>

          <Textarea
            label="Notes"
            description="Anything else staff should know before sending an order."
            autosize
            minRows={2}
            maxRows={6}
            error={errors.notes?.message}
            errorProps={{ role: 'alert' }}
            {...register('notes')}
          />

          <Controller
            control={control}
            name="active"
            render={({ field }) => (
              <Switch
                label="Active"
                description="Inactive suppliers stay on the list but cannot be picked for an order."
                checked={field.value}
                onChange={(event) => field.onChange(event.currentTarget.checked)}
              />
            )}
          />

          <DialogActions>
            <Button variant="default" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting} disabled={upload.isPending}>
              {supplier ? 'Save changes' : 'Add supplier'}
            </Button>
          </DialogActions>
        </Stack>
      </form>
    </Modal>
  )
}
