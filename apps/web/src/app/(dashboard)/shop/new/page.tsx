import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { PageShell } from '@/components/page-shell'
import { ProductEditor } from '@/features/shop/components/product-editor'
import { ShopNotConnected } from '@/features/shop/components/shop-not-connected'
import { EMPTY_PRODUCT } from '@/features/shop/schema'
import { requireOrganizationManager } from '@/lib/auth-guard'
import { routes } from '@/lib/routes'
import { isShopConfigured } from '@/lib/shop'

export const metadata: Metadata = { title: 'New product' }

export default async function NewShopProductPage() {
  await requireOrganizationManager()

  return (
    <PageShell>
      <PageHeader
        title="New product"
        description="Name it, set its prices by quantity, and add the choices customers pick from. Save it as a draft until it is ready to sell."
        breadcrumbs={[{ label: 'Shop', href: routes.shop }, { label: 'New product' }]}
      />
      {isShopConfigured() ? <ProductEditor defaults={EMPTY_PRODUCT} /> : <ShopNotConnected />}
    </PageShell>
  )
}
