'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Group, Select, Stack, Textarea, TextInput } from '@mantine/core'
import { Controller, useForm } from 'react-hook-form'
import { FormError } from '@/components/form-error'
import { LinkButton } from '@/components/link-button'
import { PageSection } from '@/components/page-section'
import { routes } from '@/lib/routes'
import {
  PRODUCT_STATUS_LABELS,
  PRODUCT_STATUSES,
  productEditorSchema,
  type CategoryOption,
  type ProductEditorInput,
  type ProductEditorValues,
  type ProductFormInput,
} from '../schema'
import { PriceTiersField } from './price-tiers-field'
import { ProductImagesField } from './product-images-field'
import { ProductOptionsField } from './product-options-field'

export interface ProductFormProps {
  /** Absent for a new product. */
  productId?: string
  defaults: ProductFormInput
  /** False when the bands were read off a variant because the portal did not price this product. */
  pricedInPortal?: boolean
  categories: readonly CategoryOption[]
  categoriesLoading: boolean
  categoriesFailed?: boolean
  /** Resolves with the product's images once saved, the picked files now among them. */
  onSave: (values: ProductEditorValues) => Promise<{ url: string }[]>
}

const SECTION_WIDTH = 880

export function ProductForm({
  productId,
  defaults,
  pricedInPortal = true,
  categories,
  categoriesLoading,
  categoriesFailed = false,
  onSave,
}: ProductFormProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductEditorInput, unknown, ProductEditorValues>({
    resolver: zodResolver(productEditorSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: { ...defaults, newImages: [] },
  })

  async function onSubmit(values: ProductEditorValues) {
    try {
      const images = await onSave(values)
      // The picked files are uploaded now, so a second save must not send them again.
      reset({ ...values, images, newImages: [] })
    } catch (error) {
      if (error && typeof error === 'object' && 'images' in error && Array.isArray(error.images)) {
        setValue('images', error.images as { url: string }[])
        setValue('newImages', [])
      }
      setError('root', {
        message: error instanceof Error ? error.message : 'Could not save this product.',
      })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap="lg">
        <FormError message={errors.root?.message} title="Could not save this product" />
        {pricedInPortal ? null : (
          <Alert color="yellow" variant="light" title="Prices read from the shop">
            This product was not priced in the portal, so its bands come from its first variant and
            every choice starts with no extra. Saving applies these prices to every variant.
          </Alert>
        )}

        <PageSection title="Details" maw={SECTION_WIDTH}>
          <Stack gap="md">
            <TextInput
              {...register('title')}
              label="Name"
              placeholder="Business cards"
              required
              aria-required="true"
              error={errors.title?.message}
            />
            <Textarea
              {...register('description')}
              label="Description"
              description="What customers read on the product page: stock, sizes, turnaround."
              autosize
              minRows={3}
              error={errors.description?.message}
            />
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Select
                  ref={field.ref}
                  label="Category"
                  placeholder={categoriesLoading ? 'Loading categories…' : 'Pick a category'}
                  description={
                    categoriesFailed
                      ? 'Could not load the shop’s categories. Save without one, or reload to try again.'
                      : undefined
                  }
                  data={categories.map((category) => ({
                    value: category.id,
                    label: category.name,
                  }))}
                  value={field.value || null}
                  onChange={(value) => field.onChange(value ?? '')}
                  onBlur={field.onBlur}
                  clearable
                  searchable
                  nothingFoundMessage="No category by that name"
                  error={errors.categoryId?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select
                  ref={field.ref}
                  label="Status"
                  data={PRODUCT_STATUSES.map((status) => ({
                    value: status,
                    label: PRODUCT_STATUS_LABELS[status],
                  }))}
                  value={field.value}
                  onChange={(value) => value && field.onChange(value)}
                  onBlur={field.onBlur}
                  allowDeselect={false}
                  required
                  aria-required="true"
                />
              )}
            />
          </Stack>
        </PageSection>

        <PageSection
          title="Prices by quantity"
          description="Each band sets the price per unit for orders in that range. The shop sells 100 to 1,000 of an item; larger orders go to a quote."
          maw={SECTION_WIDTH}
        >
          <PriceTiersField control={control} errors={errors} />
        </PageSection>

        <PageSection
          title="Options"
          description="Choices like paper, size or colour. A choice can add a cost per unit on top of every band."
          maw={SECTION_WIDTH}
        >
          <ProductOptionsField control={control} errors={errors} locked={Boolean(productId)} />
        </PageSection>

        <PageSection title="Images" maw={SECTION_WIDTH}>
          <ProductImagesField control={control} errors={errors} />
        </PageSection>

        <Group justify="flex-end" maw={SECTION_WIDTH}>
          <LinkButton href={routes.shop} variant="default">
            Cancel
          </LinkButton>
          <Button type="submit" loading={isSubmitting}>
            {productId ? 'Save changes' : 'Create product'}
          </Button>
        </Group>
      </Stack>
    </form>
  )
}
