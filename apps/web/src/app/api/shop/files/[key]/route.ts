import { NextResponse } from 'next/server'
import { SHOP_FILE_KEY } from '@/features/shop/schema'
import { shopFileLocation } from '@/features/shop/service'
import { canManageOrganization, getSession, membershipOf, readProfile } from '@/lib/auth-guard'
import { isShopConfigured } from '@/lib/shop'

// Answered per viewer, so nothing between the browser and Next may cache it for everyone.
export const dynamic = 'force-dynamic'

function problem(status: number, error: string) {
  return NextResponse.json({ error }, { status })
}

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const session = await getSession()
  if (!session) return problem(401, 'Sign in to continue.')
  const profile = await readProfile(session.user.id)
  // Same people who can open shop orders, refused like a missing file for everyone else.
  if (!profile?.onboardingCompletedAt || !canManageOrganization(membershipOf(profile))) {
    return problem(404, 'That file is not available.')
  }
  if (!isShopConfigured()) return problem(503, 'The shop is not connected yet.')

  const { key } = await params
  if (!SHOP_FILE_KEY.test(key) || key.includes('..')) {
    return problem(404, 'That file is not available.')
  }

  try {
    const location = await shopFileLocation(key)
    if (!location) return problem(404, 'That file is not available.')
    const response = NextResponse.redirect(location, 302)
    response.headers.set('Cache-Control', 'private, no-store')
    return response
  } catch (error) {
    console.error('[shop] file', error)
    return problem(502, 'The shop did not answer. Try again in a moment.')
  }
}
