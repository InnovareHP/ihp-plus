import { Alert } from '@mantine/core'

// Shown instead of the catalog when the portal has no Medusa address or key to call it with.
export function ShopNotConnected() {
  return (
    <Alert color="yellow" variant="light" title="The shop is not connected" maw={720}>
      Set SHOP_URL and SHOP_SECRET_KEY on the portal (the key comes from pnpm shop:portal-key), then
      reload this page.
    </Alert>
  )
}
