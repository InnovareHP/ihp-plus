import TransferActions from "@modules/order/components/transfer-actions"
import TransferImage from "@modules/order/components/transfer-image"

export default async function TransferPage({
  params,
}: {
  params: { id: string; token: string }
}) {
  const { id, token } = params

  return (
    <div className="shop-container flex max-w-2xl flex-col items-start gap-y-6 py-12 small:py-16">
      <TransferImage />
      <div className="flex w-full min-w-0 flex-col gap-y-6">
        <h1 className="shop-display text-[40px] text-ink [overflow-wrap:anywhere] small:text-[56px]">
          Transfer request for order {id}
        </h1>
        <p className="text-base text-ink [overflow-wrap:anywhere]">
          You&#39;ve received a request to transfer ownership of your order (
          {id}). If you agree to this request, you can approve the transfer by
          clicking the button below.
        </p>
        <div className="w-full border-b border-[#d9d9d9]" />
        <p className="text-base text-ink-muted">
          If you accept, the new owner will take over all responsibilities and
          permissions associated with this order.
        </p>
        <p className="text-base text-ink-muted">
          If you do not recognize this request or wish to retain ownership, no
          further action is required.
        </p>
        <div className="w-full border-b border-[#d9d9d9]" />
        <TransferActions id={id} token={token} />
      </div>
    </div>
  )
}
