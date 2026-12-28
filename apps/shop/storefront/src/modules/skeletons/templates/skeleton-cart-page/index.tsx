import { Table } from "@medusajs/ui"

import repeat from "@lib/util/repeat"
import SkeletonCartItem from "@modules/skeletons/components/skeleton-cart-item"
import SkeletonOrderSummary from "@modules/skeletons/components/skeleton-order-summary"

// Mirrors the cart template's grid, heading, item table and summary box.
const SkeletonCartPage = () => {
  return (
    <div className="py-12 small:py-16" aria-busy="true">
      <span className="sr-only">Loading your cart</span>
      <div className="content-container">
        <div className="grid grid-cols-1 gap-y-10 small:grid-cols-[1fr_380px] small:gap-x-16">
          <div className="flex flex-col gap-y-8">
            <div className="h-14 w-60 rounded-base small:h-[75px] small:w-80 bg-gray-100 animate-pulse motion-reduce:animate-none" />
            <div className="overflow-x-auto">
              <Table className="border-collapse">
                <Table.Header className="border-b-2 border-t-0 border-ink">
                  <Table.Row className="!bg-transparent">
                    <Table.HeaderCell className="hidden !pl-0 xsmall:table-cell">
                      <div className="h-3 w-10 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
                    </Table.HeaderCell>
                    <Table.HeaderCell />
                    <Table.HeaderCell>
                      <div className="h-3 w-16 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
                    </Table.HeaderCell>
                    <Table.HeaderCell className="hidden small:table-cell">
                      <div className="h-3 w-10 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
                    </Table.HeaderCell>
                    <Table.HeaderCell className="!pr-0">
                      <div className="flex justify-end">
                        <div className="h-3 w-10 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
                      </div>
                    </Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {repeat(3).map((index) => (
                    <SkeletonCartItem key={index} />
                  ))}
                </Table.Body>
              </Table>
            </div>
          </div>
          <div>
            <SkeletonOrderSummary />
          </div>
        </div>
      </div>
    </div>
  )
}

export default SkeletonCartPage
