'use client'

import { Tabs } from '@mantine/core'
import {
  IconChartBar,
  IconDiscount,
  IconPackage,
  IconReceipt,
  IconSettings,
  IconTruckDelivery,
} from '@tabler/icons-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ScrollingTabsList } from '@/components/scrolling-tabs-list'
import { SHOP_TABS, type ShopTab } from '@/lib/routes'
import { SuppliersPanel } from '@/features/suppliers/components/suppliers-panel'
import { DiscountsPanel } from './discounts-panel'
import { ResolutionCenter } from './resolution-center'
import { OrdersTable } from './orders-table'
import { SalesOverviewPanel } from './sales-overview-panel'
import { ProductsTable } from './products-table'
import { ShopSettingsPanel } from './shop-settings-panel'

function tabOf(value: string | null): ShopTab {
  return (SHOP_TABS as readonly string[]).includes(value ?? '') ? (value as ShopTab) : 'products'
}

export function ShopTabs() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const tab = tabOf(searchParams.get('tab'))

  function openTab(next: string | null) {
    const value = tabOf(next)
    // Only the tab survives the switch, so the orders search never filters the product list.
    router.replace(value === 'products' ? pathname : `${pathname}?tab=${value}`, { scroll: false })
  }

  return (
    <Tabs value={tab} onChange={openTab} keepMounted={false}>
      <ScrollingTabsList mb="lg">
        <Tabs.Tab value="products" leftSection={<IconPackage size={16} aria-hidden />}>
          Products
        </Tabs.Tab>
        <Tabs.Tab value="orders" leftSection={<IconReceipt size={16} aria-hidden />}>
          Orders
        </Tabs.Tab>
        <Tabs.Tab value="resolutions">Resolution Center</Tabs.Tab>
        <Tabs.Tab value="sales" leftSection={<IconChartBar size={16} aria-hidden />}>
          Sales
        </Tabs.Tab>
        <Tabs.Tab value="discounts" leftSection={<IconDiscount size={16} aria-hidden />}>
          Discounts
        </Tabs.Tab>
        <Tabs.Tab value="suppliers" leftSection={<IconTruckDelivery size={16} aria-hidden />}>
          Suppliers
        </Tabs.Tab>
        <Tabs.Tab value="settings" leftSection={<IconSettings size={16} aria-hidden />}>
          Settings
        </Tabs.Tab>
      </ScrollingTabsList>

      {/* keepMounted={false}: an unopened tab must not poll the shop. */}
      <Tabs.Panel value="products">
        <ProductsTable />
      </Tabs.Panel>
      <Tabs.Panel value="orders">
        <OrdersTable />
      </Tabs.Panel>
      <Tabs.Panel value="resolutions">
        <ResolutionCenter />
      </Tabs.Panel>
      <Tabs.Panel value="sales">
        <SalesOverviewPanel />
      </Tabs.Panel>
      <Tabs.Panel value="discounts">
        <DiscountsPanel />
      </Tabs.Panel>
      <Tabs.Panel value="suppliers">
        <SuppliersPanel />
      </Tabs.Panel>
      <Tabs.Panel value="settings">
        <ShopSettingsPanel />
      </Tabs.Panel>
    </Tabs>
  )
}
