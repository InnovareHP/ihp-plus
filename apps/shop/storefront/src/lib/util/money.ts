import { isEmpty } from "./isEmpty"

type ConvertToLocaleParams = {
  amount: number
  currency_code: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  locale?: string
}

export const convertToLocale = ({
  amount,
  currency_code,
  minimumFractionDigits,
  maximumFractionDigits,
  locale = "en-US",
}: ConvertToLocaleParams) => {
  return currency_code && !isEmpty(currency_code)
    ? new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currency_code,
        minimumFractionDigits,
        maximumFractionDigits,
      }).format(amount)
    : amount.toString()
}

/** A shipping charge of zero is free shipping, not a missing price. */
export const shippingPrice = (amount: number, currency_code: string) =>
  amount === 0 ? "Free" : convertToLocale({ amount, currency_code })

// Print unit prices go below a cent ($0.045), so they keep up to four decimals.
export const convertUnitToLocale = (params: ConvertToLocaleParams) =>
  convertToLocale({
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
    ...params,
  })
