export const issues = [
  'Damage',
  'Wrong product',
  'Print defect',
  'Missing items',
  'Lost shipment',
  'Late delivery',
  'Cancellation',
  'Other',
]
export const remedies = ['Refund', 'Replacement', 'Reprint']

export function validateRequest(
  issue: string,
  remedy: string,
  quantity: number,
  ordered: number,
  photos: number,
) {
  if (!issues.includes(issue) || !remedies.includes(remedy))
    return 'Select an issue and resolution.'
  if (!Number.isSafeInteger(quantity) || quantity < 1 || !(quantity <= ordered))
    return 'Check the affected quantity.'
  if (issues.slice(0, 4).includes(issue) && !photos) return 'Attach a photo of the issue.'
  return ''
}

export function deliveryFlag(delivery: number, now = Date.now()) {
  if (!delivery || delivery > now) return 'No confirmed delivery — manual review'
  return now - delivery > 14 * 86400000 ? 'Outside 14 days — manual review' : 'Within 14 days'
}

export const transitions: Record<string, string[]> = {
  Submitted: [
    'Awaiting evidence',
    'Full refund approved',
    'Partial refund approved',
    'Reprint approved',
    'Replacement approved',
    'Rejected',
  ],
  'Awaiting evidence': ['Submitted', 'Rejected'],
  'Full refund approved': ['Refund processed'],
  'Partial refund approved': ['Refund processed'],
  'Reprint approved': ['Replacement shipped'],
  'Replacement approved': ['Replacement shipped'],
  'Refund processed': ['Resolved'],
  'Replacement shipped': ['Resolved'],
}

export function staffOptions(status: string) {
  return [...(transitions[status] ?? []).filter((s) => s !== 'Submitted'), 'Internal note']
}
