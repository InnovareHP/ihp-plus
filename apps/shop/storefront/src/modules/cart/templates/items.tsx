import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"
import { Table } from "@medusajs/ui"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
}

const ItemsTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = cart?.items
  return (
    // Phones drop the thumbnail column; the scroll box catches anything still too wide.
    <div className="overflow-x-auto">
      <h2 className="sr-only">Items</h2>
      <Table className="border-collapse">
        <Table.Header className="border-t-0 border-b-2 border-ink">
          <Table.Row className="!bg-transparent text-xs font-semibold uppercase tracking-wide text-ink">
            <Table.HeaderCell className="hidden !pl-0 xsmall:table-cell">
              Item
            </Table.HeaderCell>
            <Table.HeaderCell>
              <span className="xsmall:hidden">Item</span>
            </Table.HeaderCell>
            <Table.HeaderCell>Quantity</Table.HeaderCell>
            <Table.HeaderCell className="hidden small:table-cell">
              Price
            </Table.HeaderCell>
            <Table.HeaderCell className="!pr-0 text-right">
              Total
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {items
            ? items
                .sort((a, b) => {
                  return (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
                })
                .map((item) => {
                  return (
                    <Item
                      key={item.id}
                      item={item}
                      currencyCode={cart?.currency_code}
                    />
                  )
                })
            : repeat(5).map((i) => {
                return <SkeletonLineItem key={i} />
              })}
        </Table.Body>
      </Table>
    </div>
  )
}

export default ItemsTemplate
