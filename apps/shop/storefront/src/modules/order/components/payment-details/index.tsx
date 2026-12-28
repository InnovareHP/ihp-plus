import { isManual, isStripeLike, paymentInfoMap } from "@lib/constants"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const payment = order.payment_collections?.[0]?.payments?.[0]

  return (
    <section aria-labelledby="order-payment-heading">
      <h2
        id="order-payment-heading"
        className="mb-4 text-xl font-semibold leading-[23px] text-ink"
      >
        Payment
      </h2>
      {payment && (
        <div className="grid grid-cols-1 gap-6 rounded-[10px] border border-[#d9d9d9] p-5 xsmall:grid-cols-[1fr_2fr]">
          <div className="flex min-w-0 flex-col">
            <p className="mb-1 text-sm font-medium text-ink">Payment method</p>
            <p
              className="break-words text-sm text-ink-muted"
              data-testid="payment-method"
            >
              {paymentInfoMap[payment.provider_id]?.title ??
                payment.provider_id}
            </p>
          </div>
          <div className="flex min-w-0 flex-col">
            <p className="mb-1 text-sm font-medium text-ink">Payment details</p>
            <div className="flex items-center gap-2 text-sm text-ink-muted">
              <span className="flex h-7 w-fit shrink-0 items-center rounded-base bg-canvas p-2 text-ink">
                {paymentInfoMap[payment.provider_id]?.icon}
              </span>
              <p className="min-w-0 break-words" data-testid="payment-amount">
                {isStripeLike(payment.provider_id) && payment.data?.card_last4
                  ? `**** **** **** ${payment.data.card_last4}`
                  : isManual(payment.provider_id)
                  ? "Awaiting payment — we'll email payment instructions"
                  : `${convertToLocale({
                      amount: payment.amount,
                      currency_code: order.currency_code,
                    })} paid at ${new Date(
                      payment.created_at ?? ""
                    ).toLocaleString()}`}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default PaymentDetails
