import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@/test/render'
import type { ContractRow } from '../schema'
import { ContractsTable } from './contracts-table'

const rpc = vi.hoisted(() => ({
  listContracts: vi.fn(),
  getContract: vi.fn(),
  createContract: vi.fn(),
  updateContract: vi.fn(),
  setContractStatus: vi.fn(),
  getContractTemplate: vi.fn(),
  updateContractTemplate: vi.fn(),
  listCatalog: vi.fn(),
  updateCatalogItem: vi.fn(),
  setCatalogItemArchived: vi.fn(),
  createCatalogItem: vi.fn(),
  listContractInvoices: vi.fn(),
  listContractActivity: vi.fn(),
}))

vi.mock('../rpc', () => rpc)
vi.mock('next/navigation', () => ({
  usePathname: () => '/clients',
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams('tab=contracts'),
}))

const ROW: ContractRow = {
  id: 'contract-1',
  reference: 'C-0001',
  title: 'Website maintenance',
  clientId: 'client-1',
  clientName: 'Riverside Care',
  status: 'active',
  billingCycle: 'monthly',
  subtotalCents: 120000,
  startDate: undefined,
  endDate: undefined,
  signedAt: undefined,
  createdAt: '2026-09-01T00:00:00.000Z',
  isBilled: false,
}

beforeEach(() => {
  vi.clearAllMocks()
  rpc.listContracts.mockResolvedValue({
    rows: [ROW],
    pageInfo: { page: 1, pageSize: 25, total: 1, pageCount: 1, hasPrevious: false, hasNext: false },
  })
})

describe('ContractsTable', () => {
  it('sums a contract up in one line for the phone card', async () => {
    render(<ContractsTable canManage={false} billingEnabled={false} />)

    const row = await screen.findByRole('row', { name: /Website maintenance/ })
    expect(within(row).getByText(/^Riverside Care · \$1,200(\.00)? monthly$/)).toBeInTheDocument()
  })
})
