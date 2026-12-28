import { Anchor, Group, SimpleGrid, Stack, Text } from '@mantine/core'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/page-header'
import { PageSection } from '@/components/page-section'
import { PageShell } from '@/components/page-shell'
import { OrderAddress } from '@/features/shop/components/order-address'
import { OrderFulfillmentPanel } from '@/features/shop/components/order-fulfillment-panel'
import { OrderItemsTable } from '@/features/shop/components/order-items-table'
import { OrderProofPanel } from '@/features/shop/components/order-proof-panel'
import { OrderRefundPanel } from '@/features/shop/components/order-refund-panel'
import { OrderStatusBadge } from '@/features/shop/components/order-status-badge'
import { OrderStatusHistory } from '@/features/shop/components/order-status-history'
import { OrderSupplierPanel } from '@/features/shop/components/order-supplier-panel'
import { ShopNotConnected } from '@/features/shop/components/shop-not-connected'
import {
  fulfillmentStatusLook,
  orderStatusLook,
  paymentProviderLabel,
  paymentStatusLook,
} from '@/features/shop/order-status'
import { orderHistory } from '@/features/shop/order-history'
import { loadOrder } from '@/features/shop/service'
import { requireOrganizationManager } from '@/lib/auth-guard'
import { routes, SHOP_ORDERS_ROUTE } from '@/lib/routes'
import { isShopConfigured } from '@/lib/shop'

export const metadata: Metadata = { title: 'Order' }

const placed = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeStyle: 'short' })

export default async function ShopOrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params
  await requireOrganizationManager()

  const crumbs = [
    { label: 'Shop', href: routes.shop },
    { label: 'Orders', href: SHOP_ORDERS_ROUTE },
  ]

  if (!isShopConfigured()) {
    return (
      <PageShell>
        <PageHeader title="Order" breadcrumbs={crumbs} />
        <ShopNotConnected />
      </PageShell>
    )
  }

  // An unreachable shop throws here, which the dashboard's error page turns into a retry.
  const order = await loadOrder(orderId)
  if (!order) notFound()

  return (
    <PageShell>
      <Stack gap="lg">
        <PageHeader
          title={`Order #${order.displayId}`}
          description={`Placed ${placed.format(new Date(order.placedAt))}`}
          breadcrumbs={[...crumbs, { label: `#${order.displayId}` }]}
          back={{ label: 'Back to orders', href: SHOP_ORDERS_ROUTE }}
        />

        <Group gap="xs">
          <OrderStatusBadge look={orderStatusLook(order.status)} kind="Order" />
          <OrderStatusBadge look={paymentStatusLook(order.paymentStatus)} kind="Payment" />
          <OrderStatusHistory
            look={fulfillmentStatusLook(order.fulfillmentStatus)}
            kind="Fulfillment"
            history={orderHistory(order)}
          />
        </Group>

        <PageSection title="Proof">
          <OrderProofPanel order={order} />
        </PageSection>

        <PageSection
          title="Supplier"
          description="Who makes this order once the customer approves the proof."
        >
          <OrderSupplierPanel order={order} />
        </PageSection>

        <PageSection
          title="Shipping"
          description={
            order.shippingMethod ? `The customer chose ${order.shippingMethod}.` : undefined
          }
        >
          <OrderFulfillmentPanel order={order} />
        </PageSection>

        {order.refunds ? (
          <PageSection
            title="Refund"
            description="For a reprint, a late delivery or a goodwill credit, without canceling the order."
          >
            <OrderRefundPanel order={{ ...order, refunds: order.refunds }} />
          </PageSection>
        ) : null}

        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
          <PageSection title="Customer">
            <Stack gap={4}>
              <Text size="sm" fw={500}>
                {order.customer}
              </Text>
              {order.email ? (
                <Anchor href={`mailto:${order.email}`} size="sm">
                  {order.email}
                </Anchor>
              ) : (
                <Text size="sm" c="dimmed">
                  No email on this order
                </Text>
              )}
              <Text size="sm" c="dimmed">
                Payment method: {paymentProviderLabel(order.paymentProvider)}
              </Text>
            </Stack>
          </PageSection>
          <PageSection title="Ship to">
            <OrderAddress address={order.shippingAddress} missing="No shipping address given." />
          </PageSection>
          <PageSection title="Bill to">
            <OrderAddress address={order.billingAddress} missing="Same as shipping." />
          </PageSection>
        </SimpleGrid>

        <PageSection
          title="Items"
          description={`${order.itemCount.toLocaleString('en-US')} units across ${order.items.length} ${order.items.length === 1 ? 'line' : 'lines'}.`}
        >
          <OrderItemsTable order={order} />
        </PageSection>
      </Stack>
    </PageShell>
  )
}
