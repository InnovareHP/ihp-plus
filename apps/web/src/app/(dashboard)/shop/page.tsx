import type { Metadata } from 'next'
import { LinkButton } from '@/components/link-button'
import { PageHeader } from '@/components/page-header'
import { PageShell } from '@/components/page-shell'
import { ProductsTable } from '@/features/shop/components/products-table'
import { ShopNotConnected } from '@/features/shop/components/shop-not-connected'
import { requireOrganizationManager } from '@/lib/auth-guard'
import { NEW_SHOP_PRODUCT_ROUTE } from '@/lib/routes'
import { isShopConfigured } from '@/lib/shop'

export const metadata: Metadata = { title: 'Shop' }

export default async function ShopPage() {
  await requireOrganizationManager()
  const connected = isShopConfigured()

  return (
    <PageShell>
      <PageHeader
        title="Shop"
        description="The print products customers can order online, with their prices by quantity."
        actions={
          connected ? <LinkButton href={NEW_SHOP_PRODUCT_ROUTE}>Add product</LinkButton> : null
        }
      />
      {connected ? <ProductsTable /> : <ShopNotConnected />}
    </PageShell>
  )
}
