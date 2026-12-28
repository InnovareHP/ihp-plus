import { declineTransferRequest } from "@lib/data/orders"
import TransferImage from "@modules/order/components/transfer-image"

export default async function TransferPage({
  params,
}: {
  params: { id: string; token: string }
}) {
  const { id, token } = params

  const { success, error } = await declineTransferRequest(id, token)

  return (
    <div className="shop-container flex max-w-2xl flex-col items-start gap-y-6 py-12 small:py-16">
      <TransferImage />
      <div className="flex w-full min-w-0 flex-col gap-y-6">
        {success && (
          <>
            <h1 className="shop-display text-[40px] text-ink small:text-[56px]">
              Order transfer declined!
            </h1>
            <p className="text-base text-ink [overflow-wrap:anywhere]">
              Transfer of order {id} has been successfully declined.
            </p>
          </>
        )}
        {!success && (
          <>
            <h1 className="shop-display text-[40px] text-ink small:text-[56px]">
              Transfer not declined
            </h1>
            <p className="text-base text-ink">
              There was an error declining the transfer. Please try again.
            </p>
            {error && (
              <p role="alert" className="text-sm text-rose-700 break-words">
                Error message: {error}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
