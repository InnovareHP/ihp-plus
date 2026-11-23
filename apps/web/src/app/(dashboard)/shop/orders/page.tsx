import { redirect } from 'next/navigation'
import { SHOP_ORDERS_ROUTE } from '@/lib/routes'

// The order list is a tab on the shop page; a hand-typed /shop/orders lands there.
export default function ShopOrdersPage() {
  redirect(SHOP_ORDERS_ROUTE)
}
