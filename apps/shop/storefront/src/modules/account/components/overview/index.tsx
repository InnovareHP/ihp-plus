import ChevronDown from "@modules/common/icons/chevron-down"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Overview = ({ customer, orders }: OverviewProps) => {
  return (
    <div data-testid="overview-page-wrapper">
      <div className="hidden small:block">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h1
            className="shop-display min-w-0 break-words text-[40px] text-ink small:text-[48px]"
            data-testid="welcome-message"
            data-value={customer?.first_name}
          >
            Hello {customer?.first_name}
          </h1>
          <p className="min-w-0 break-all text-sm text-ink-muted">
            Signed in as:{" "}
            <span
              className="font-semibold text-ink"
              data-testid="customer-email"
              data-value={customer?.email}
            >
              {customer?.email}
            </span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-[10px] border border-[#d9d9d9] p-5">
            <h2 className="text-base font-semibold text-ink">Profile</h2>
            <p className="mt-3 flex items-baseline gap-x-2">
              <span
                className="font-display text-[32px] font-semibold leading-none text-ink"
                data-testid="customer-profile-completion"
                data-value={getProfileCompletion(customer)}
              >
                {getProfileCompletion(customer)}%
              </span>
              <span className="text-sm uppercase text-ink-muted">
                Completed
              </span>
            </p>
          </div>
          <div className="rounded-[10px] border border-[#d9d9d9] p-5">
            <h2 className="text-base font-semibold text-ink">Addresses</h2>
            <p className="mt-3 flex items-baseline gap-x-2">
              <span
                className="font-display text-[32px] font-semibold leading-none text-ink"
                data-testid="addresses-count"
                data-value={customer?.addresses?.length || 0}
              >
                {customer?.addresses?.length || 0}
              </span>
              <span className="text-sm uppercase text-ink-muted">Saved</span>
            </p>
          </div>
        </div>

        <section className="mt-10">
          <h2 className="text-xl font-semibold leading-[23px] text-ink">
            Recent orders
          </h2>
          <ul
            className="mt-4 flex flex-col gap-y-3"
            data-testid="orders-wrapper"
          >
            {orders && orders.length > 0 ? (
              orders.slice(0, 5).map((order) => {
                return (
                  <li
                    key={order.id}
                    data-testid="order-wrapper"
                    data-value={order.id}
                  >
                    <LocalizedClientLink
                      href={`/account/orders/details/${order.id}`}
                      className="flex items-center justify-between gap-x-4 rounded-[10px] border border-[#d9d9d9] p-5 transition-colors hover:border-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 motion-reduce:transition-none"
                    >
                      <div className="grid flex-1 grid-cols-3 grid-rows-2 gap-x-4 gap-y-1 text-sm">
                        <span className="font-medium text-ink-muted">
                          Date placed
                        </span>
                        <span className="font-medium text-ink-muted">
                          Order number
                        </span>
                        <span className="font-medium text-ink-muted">
                          Total amount
                        </span>
                        <span
                          className="text-ink"
                          data-testid="order-created-date"
                        >
                          {new Date(order.created_at).toDateString()}
                        </span>
                        <span
                          className="font-semibold text-ink"
                          data-testid="order-id"
                          data-value={order.display_id}
                        >
                          #{order.display_id}
                        </span>
                        <span className="text-ink" data-testid="order-amount">
                          {convertToLocale({
                            amount: order.total,
                            currency_code: order.currency_code,
                          })}
                        </span>
                      </div>
                      <span
                        className="flex shrink-0 items-center text-brand-600"
                        data-testid="open-order-button"
                      >
                        <span className="sr-only">
                          Go to order #{order.display_id}
                        </span>
                        <ChevronDown className="-rotate-90" aria-hidden />
                      </span>
                    </LocalizedClientLink>
                  </li>
                )
              })
            ) : (
              <li
                className="rounded-[10px] border border-dashed border-[#d9d9d9] p-5 text-sm text-ink-muted"
                data-testid="no-orders-message"
              >
                No recent orders
              </li>
            )}
          </ul>
        </section>
      </div>
    </div>
  )
}

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  let count = 0

  if (!customer) {
    return 0
  }

  if (customer.email) {
    count++
  }

  if (customer.first_name && customer.last_name) {
    count++
  }

  if (customer.phone) {
    count++
  }

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  if (billingAddress) {
    count++
  }

  return (count / 4) * 100
}

export default Overview
