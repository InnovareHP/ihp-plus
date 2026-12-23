export interface StatusLook {
  label: string
  color: string
}

const ORDER: Record<string, StatusLook> = {
  pending: { label: 'Open', color: 'blue' },
  requires_action: { label: 'Needs action', color: 'orange' },
  completed: { label: 'Completed', color: 'green' },
  canceled: { label: 'Canceled', color: 'gray' },
  archived: { label: 'Archived', color: 'gray' },
  draft: { label: 'Draft', color: 'gray' },
}

const PAYMENT: Record<string, StatusLook> = {
  not_paid: { label: 'Not paid', color: 'red' },
  awaiting: { label: 'Awaiting payment', color: 'yellow' },
  authorized: { label: 'Authorized', color: 'blue' },
  partially_authorized: { label: 'Partly authorized', color: 'yellow' },
  captured: { label: 'Paid', color: 'green' },
  partially_captured: { label: 'Partly paid', color: 'yellow' },
  partially_refunded: { label: 'Partly refunded', color: 'grape' },
  refunded: { label: 'Refunded', color: 'grape' },
  canceled: { label: 'Canceled', color: 'gray' },
  requires_action: { label: 'Needs action', color: 'orange' },
}

const FULFILLMENT: Record<string, StatusLook> = {
  needs_proof: { label: 'Needs proof', color: 'orange' },
  proof_sent: { label: 'Proof sent', color: 'yellow' },
  proof_changes: { label: 'Changes asked', color: 'orange' },
  not_fulfilled: { label: 'To print', color: 'yellow' },
  processing: { label: 'Processing', color: 'grape' },
  sent_to_supplier: { label: 'Order sent', color: 'violet' },
  printing: { label: 'Printing', color: 'indigo' },
  partially_fulfilled: { label: 'Partly packed', color: 'yellow' },
  fulfilled: { label: 'Packed', color: 'blue' },
  partially_shipped: { label: 'Partly shipped', color: 'cyan' },
  shipped: { label: 'Shipped', color: 'cyan' },
  partially_delivered: { label: 'Partly delivered', color: 'teal' },
  delivered: { label: 'Delivered', color: 'green' },
  canceled: { label: 'Canceled', color: 'gray' },
}

// Medusa adds statuses between releases, so an unknown one still renders as readable words.
function lookup(table: Record<string, StatusLook>, status: string): StatusLook {
  return (
    table[status] ?? {
      label: status
        ? status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ')
        : 'Unknown',
      color: 'gray',
    }
  )
}

export const orderStatusLook = (status: string) => lookup(ORDER, status)
export const paymentStatusLook = (status: string) => lookup(PAYMENT, status)
export const fulfillmentStatusLook = (status: string) => lookup(FULFILLMENT, status)

export const ORDER_FILTER_LABELS: Record<string, string> = {
  all: 'All orders',
  pending: 'Open',
  requires_action: 'Needs action',
  completed: 'Completed',
  canceled: 'Canceled',
}

export function paymentProviderLabel(providerId: string | null) {
  if (!providerId) return 'No payment recorded'
  if (providerId.startsWith('pp_stripe')) return 'Card (Stripe)'
  if (providerId === 'pp_system_default') return 'Bank transfer or invoice'
  return providerId.replace(/^pp_/, '')
}

// Amounts come from Medusa in major units, and print unit prices can run to fractions of a cent.
export function formatMoney(amount: number, currency: string, unit = false) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
    maximumFractionDigits: unit ? 4 : 2,
  }).format(amount)
}
