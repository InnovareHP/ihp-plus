'use client'

import { Alert, Button, Skeleton, Stack, Text } from '@mantine/core'
import { useSaveShopSettings, useShopSettings } from '../use-shop'
import { BusinessCustomersPanel } from './business-customers-panel'
import { ShopSettingsForm } from './shop-settings-form'

export function ShopSettingsPanel() {
  const settings = useShopSettings()
  const save = useSaveShopSettings()

  if (settings.isPending) {
    return (
      <Stack gap="md" maw={720} aria-busy="true" aria-label="Loading shop settings">
        <Skeleton height={90} />
        <Skeleton height={90} />
      </Stack>
    )
  }
  if (settings.isError) {
    return (
      <Alert color="red" role="alert" title="Could not load the shop settings">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{settings.error.message}</Text>
          <Button size="xs" variant="light" onClick={() => settings.refetch()}>
            Try again
          </Button>
        </Stack>
      </Alert>
    )
  }
  if (!settings.data) {
    return (
      <Text size="sm">
        US shipping is not set up in the shop yet. Run the shop&apos;s us-shipping script once, then
        reload this page.
      </Text>
    )
  }
  return (
    <Stack gap="xl">
      <ShopSettingsForm
        defaultValues={settings.data}
        error={save.isError ? save.error.message : null}
        onSave={(values) => save.mutateAsync(values)}
      />
      <BusinessCustomersPanel />
    </Stack>
  )
}
