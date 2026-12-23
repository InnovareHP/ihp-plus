import { NextResponse } from 'next/server'
import { readSupplierPdf } from '@/features/shop/service'
import { canManageOrganization, getSession, membershipOf, readProfile } from '@/lib/auth-guard'
import { isShopConfigured } from '@/lib/shop'

// Answered per viewer, so nothing between the browser and Next may cache it for everyone.
export const dynamic = 'force-dynamic'

const ORDER_ID = /^order_[A-Za-z0-9]+$/

function problem(status: number, error: string) {
  return NextResponse.json({ error }, { status })
}

export async function GET(_request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const session = await getSession()
  if (!session) return problem(401, 'Sign in to continue.')
  const profile = await readProfile(session.user.id)
  // Refused like a missing order, so an order id reveals nothing to someone who is not an admin.
  if (!profile?.onboardingCompletedAt || !canManageOrganization(membershipOf(profile))) {
    return problem(404, 'That order is not available.')
  }
  if (!isShopConfigured()) return problem(503, 'The shop is not connected yet.')

  const { orderId } = await params
  if (!ORDER_ID.test(orderId)) return problem(404, 'That order is not available.')

  try {
    const { name, content } = await readSupplierPdf(orderId)
    return new Response(new Uint8Array(content), {
      headers: {
        'Cache-Control': 'private, no-store',
        'Content-Type': 'application/pdf',
        'Content-Length': String(content.length),
        'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(name)}`,
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    const status = (error as { status?: number }).status
    if (status === 404) return problem(404, 'That order is not available.')
    // The shop refuses an order that is not ready to send, and its reason says what is missing.
    if (status === 400) {
      return problem(409, error instanceof Error ? error.message : 'This order is not ready.')
    }
    console.error('[shop] supplier pdf', error)
    return problem(502, 'The shop did not answer. Try again in a moment.')
  }
}
