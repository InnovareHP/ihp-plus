import { NextResponse } from 'next/server'
import { readContract } from '@/features/suppliers/service'
import { canManageOrganization, getSession, membershipOf, readProfile } from '@/lib/auth-guard'
import { isShopConfigured } from '@/lib/shop'

// Answered per viewer, so nothing between the browser and Next may cache it for everyone.
export const dynamic = 'force-dynamic'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function problem(status: number, error: string) {
  return NextResponse.json({ error }, { status })
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ contractId: string }> },
) {
  const session = await getSession()
  if (!session) return problem(401, 'Sign in to continue.')
  const profile = await readProfile(session.user.id)
  // Refused like a missing file, so a contract id reveals nothing to someone who is not an admin.
  if (!profile?.onboardingCompletedAt || !canManageOrganization(membershipOf(profile))) {
    return problem(404, 'That contract is not available.')
  }
  if (!isShopConfigured()) return problem(503, 'The shop is not connected yet.')

  const { contractId } = await params
  if (!UUID.test(contractId)) return problem(404, 'That contract is not available.')

  try {
    const { name, mime, content } = await readContract(contractId)
    return new Response(new Uint8Array(content), {
      headers: {
        'Cache-Control': 'private, no-store',
        'Content-Type': mime,
        'Content-Length': String(content.length),
        'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(name)}`,
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    if ((error as { status?: number }).status === 404) {
      return problem(404, 'That contract is not available.')
    }
    console.error('[suppliers] contract', error)
    return problem(502, 'The shop did not answer. Try again in a moment.')
  }
}
