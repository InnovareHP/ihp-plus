import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PageShell } from '@/components/page-shell'
import { PageHeader } from '@/components/page-header'
import { ClientTabs } from '@/features/clients/components/client-tabs'
import { ClientsSkeleton } from '@/features/clients/components/clients-skeleton'
import { requireOrganizationManager } from '@/lib/auth-guard'
import { isStripeConfigured } from '@/lib/stripe'

export const metadata: Metadata = { title: 'Clients' }

export default async function ClientsPage() {
  await requireOrganizationManager()
  // Read here so only whether the keys are set reaches the browser, never the keys.
  const billingEnabled = isStripeConfigured()

  return (
    <PageShell>
      <PageHeader
        title="Clients"
        description="Every client this organization works with, what they have signed, and the rates it is all priced from."
      />
      {/* The table keeps its page, sort and filters in the URL, which needs a boundary. */}
      <Suspense fallback={<ClientsSkeleton />}>
        <ClientTabs canManage billingEnabled={billingEnabled} />
      </Suspense>
    </PageShell>
  )
}
