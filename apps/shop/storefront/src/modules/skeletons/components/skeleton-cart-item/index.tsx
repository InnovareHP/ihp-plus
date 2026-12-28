import { Table } from "@medusajs/ui"

// Column for column with the cart's Item row, including the cells phones hide.
const SkeletonCartItem = () => {
  return (
    <Table.Row className="w-full border-b border-[#d9d9d9] hover:bg-transparent">
      <Table.Cell className="hidden w-24 py-5 !pl-0 pr-4 xsmall:table-cell">
        <div className="aspect-square w-12 rounded-[10px] small:w-24 bg-gray-100 animate-pulse motion-reduce:animate-none" />
      </Table.Cell>
      <Table.Cell className="text-left">
        <div className="flex flex-col gap-y-2">
          <div className="h-5 w-32 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
          <div className="h-4 w-24 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
        </div>
      </Table.Cell>
      <Table.Cell>
        <div className="flex items-center gap-1 small:gap-2">
          <div className="h-11 w-11 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
          <div className="h-11 w-16 rounded-base small:w-24 bg-gray-100 animate-pulse motion-reduce:animate-none" />
        </div>
        <div className="mt-2 h-3 w-24 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
      </Table.Cell>
      <Table.Cell className="hidden small:table-cell">
        <div className="h-4 w-14 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
      </Table.Cell>
      <Table.Cell className="!pr-0">
        <div className="flex justify-end">
          <div className="h-4 w-16 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
        </div>
      </Table.Cell>
    </Table.Row>
  )
}

export default SkeletonCartItem
