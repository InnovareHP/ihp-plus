import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/page-header'
import { PageShell } from '@/components/page-shell'
import { ProductEditor } from '@/features/shop/components/product-editor'
import { ShopNotConnected } from '@/features/shop/components/shop-not-connected'
import { loadProduct } from '@/features/shop/service'
import { requireOrganizationManager } from '@/lib/auth-guard'
import { routes } from '@/lib/routes'
import { isShopConfigured } from '@/lib/shop'

export const metadata: Metadata = { title: 'Edit product' }

export default async function ShopProductPage({
  params,
}: {
  params: Promise<{ productId: string }>
}) {
  const { productId } = await params
  await requireOrganizationManager()

  if (!isShopConfigured()) {
    return (
      <PageShell>
        <PageHeader title="Edit product" breadcrumbs={[{ label: 'Shop', href: routes.shop }]} />
        <ShopNotConnected />
      </PageShell>
    )
  }

  // An unreachable shop throws here, which the dashboard's error page turns into a retry.
  const product = await loadProduct(productId)
  if (!product) notFound()

  return (
    <PageShell>
      <PageHeader
        title={product.values.title}
        description="Change its details, prices or extras. Customers see the new prices on their next visit."
        breadcrumbs={[{ label: 'Shop', href: routes.shop }, { label: product.values.title }]}
      />
      <ProductEditor
        key={productId}
        productId={productId}
        defaults={product.values}
        pricedInPortal={product.pricedInPortal}
      />
    </PageShell>
  )
}
