'use client'

import { Button, FileInput, Group, Image, Stack, Text } from '@mantine/core'
import { IconPhoto } from '@tabler/icons-react'
import { Controller, useFieldArray, type Control, type FieldErrors } from 'react-hook-form'
import { IMAGE_TYPES, MAX_IMAGES, type ProductEditorInput } from '../schema'

export interface ProductImagesFieldProps {
  control: Control<ProductEditorInput>
  errors: FieldErrors<ProductEditorInput>
}

export function ProductImagesField({ control, errors }: ProductImagesFieldProps) {
  const images = useFieldArray({ control, name: 'images' })

  return (
    <Stack gap="md">
      {images.fields.length ? (
        <Group gap="md">
          {images.fields.map((image, index) => (
            <Stack key={image.id} gap={4} align="center">
              <Image
                src={image.url}
                alt={`Product image ${index + 1}${index === 0 ? ', shown first' : ''}`}
                w={96}
                h={96}
                fit="cover"
                radius="sm"
              />
              <Button
                variant="subtle"
                color="red"
                size="compact-xs"
                onClick={() => images.remove(index)}
              >
                Remove image {index + 1}
              </Button>
            </Stack>
          ))}
        </Group>
      ) : (
        <Text size="sm" c="dimmed">
          No images yet. The first image is the one the shop shows in lists.
        </Text>
      )}
      <Controller
        control={control}
        name="newImages"
        render={({ field }) => (
          <FileInput
            ref={field.ref}
            name={field.name}
            value={field.value ?? []}
            onChange={field.onChange}
            onBlur={field.onBlur}
            multiple
            clearable
            accept={IMAGE_TYPES.join(',')}
            label="Add images"
            description={`PNG, JPEG or WebP, up to 8 MB each and ${MAX_IMAGES} per product. They upload when you save.`}
            placeholder="Pick image files"
            leftSection={<IconPhoto size={16} aria-hidden />}
            error={errors.newImages?.message}
          />
        )}
      />
    </Stack>
  )
}
