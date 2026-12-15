'use server'

import { canManageOrganization, membershipOf, requireOnboarded } from '@/lib/auth-guard'
import { isShopConfigured, shop } from '@/lib/shop'

export type Resolution = {
  id: string
  order_id: string
  display_id: string
  email: string
  product: string
  quantity: number
  issue: string
  preference: string
  flag: string
  status: string
  version: number
  options: string[]
  history: {
    action: string
    at: string
    message: string
    actor: string
    files?: { id: string; mime: string }[]
  }[]
}

async function admin() {
  const { profile, user } = await requireOnboarded()
  if (!canManageOrganization(membershipOf(profile)) || !isShopConfigured()) {
    throw Error('Shop administration required.')
  }
  return user.id
}

export async function listResolutions(offset: number) {
  await admin()
  return shop.client.fetch<{ claims: Resolution[]; more: boolean }>('/admin/resolutions', {
    query: { offset },
    cache: 'no-store',
  })
}

export async function evidence(file: string) {
  await admin()
  return shop.client.fetch<{ mime: string; data: string }>('/admin/resolutions', {
    query: { file },
    cache: 'no-store',
  })
}

export async function decide(id: string, version: number, action: string, message: string) {
  const actor = await admin()
  await shop.client.fetch('/admin/resolutions', {
    method: 'POST',
    body: { id, version, action, message, actor },
  })
}
