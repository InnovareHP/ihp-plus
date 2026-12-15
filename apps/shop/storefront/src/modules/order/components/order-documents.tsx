"use client"

import { HttpTypes } from "@medusajs/types"
import { Button } from "@medusajs/ui"
import { POLICY_FACTS } from "@modules/policies/content"
import { useRef } from "react"

export default function OrderDocuments({ order }: { order: HttpTypes.StoreOrder }) {
  const content = useRef<HTMLDivElement>(null)
  if (order.status === "canceled") return null
  const paid = order.payment_status === "captured"
  const address = order.billing_address || order.shipping_address
  const currency = new Intl.NumberFormat("en-US", {
    style: "currency", currency: order.currency_code, currencyDisplay: "code",
  })
  const download = (kind: "Invoice" | "Receipt") => {
    const title = kind + " #" + Number(order.display_id)
    // React escapes customer and product text before the document is serialized.
    const html = `<!doctype html><html lang="en"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>${title}</title><style>
      body{max-width:760px;margin:3em auto;padding:0 5%;font:16px/1.5 system-ui;color:#172339}
      table{width:100%;border-collapse:collapse;text-align:left}
      th,td{padding:10px 0;border-bottom:1px solid #ddd;overflow-wrap:anywhere}
      td:last-child,th:last-child{text-align:right}tr{break-inside:avoid}
      </style><body><h1>${title}</h1>${content.current!.innerHTML}</body></html>`
    const link = document.createElement("a")
    link.href = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }))
    link.download = kind + "-" + Number(order.display_id) + ".html"
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => download("Invoice")}>Download invoice</Button>
        {paid && <Button variant="secondary" onClick={() => download("Receipt")}>Download receipt</Button>}
      </div>
      <p className="text-small-regular text-ui-fg-subtle">
        Open the downloaded HTML file to print or save as PDF.
        {!paid && " Receipts are available after full payment."}
      </p>
      <div hidden ref={content}>
        <strong>{POLICY_FACTS.shopName}</strong>
        <p>{POLICY_FACTS.mailingAddress}<br />{POLICY_FACTS.contactEmail}</p>
        <p>Order date: {new Date(order.created_at).toLocaleDateString("en-US")}<br />
          Payment: {paid ? "Paid in full" : order.payment_status?.replaceAll("_", " ") || "Unconfirmed"}
        </p>
        <p>{address?.company} {address?.first_name} {address?.last_name}<br />
          {[address?.address_1, address?.address_2, address?.city, address?.province,
            address?.postal_code, address?.country_code].filter(Boolean).join(", ")}<br />
          {order.email}</p>
        <table>
          <thead><tr><th>Item</th><th>Qty</th><th>Total</th></tr></thead>
          <tbody>
            {order.items?.map(item => (
              <tr key={item.id}><td>{item.product_title || item.title} {item.variant_title}</td>
                <td>{item.quantity}</td><td>{currency.format(item.total)}</td></tr>
            ))}
          </tbody>
        </table>
        <p>Shipping: {currency.format(order.shipping_total)}<br />
          Discounts: {currency.format(order.discount_total)}<br />
          Tax: {currency.format(order.tax_total)}</p>
        <strong>Order total: {currency.format(order.total)}</strong>
      </div>
    </div>
  )
}
