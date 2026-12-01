import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor } from '@/test/render'
import type { BillingStatementValues } from '../schema'
import { BillingStatementModal } from './billing-statement-modal'

const print = vi.hoisted(() => ({ printHtml: vi.fn() }))
const rpc = vi.hoisted(() => ({ saveBillingStatement: vi.fn(), listBillingStatements: vi.fn() }))
const toast = vi.hoisted(() => ({ show: vi.fn() }))
const download = vi.hoisted(() => ({ downloadFile: vi.fn() }))
const mail = vi.hoisted(() => ({ openMailto: vi.fn() }))

vi.mock('../utils/billing-statement', async (original) => ({
  ...(await original<typeof import('../utils/billing-statement')>()),
  printHtml: print.printHtml,
}))
vi.mock('../rpc', () => rpc)
vi.mock('@/lib/download', () => download)
vi.mock('@/lib/mailto', () => mail)
vi.mock('@mantine/notifications', () => ({ notifications: { show: toast.show } }))

const INITIAL: BillingStatementValues = {
  contractorName: 'Dana Reyes',
  position: 'Virtual assistant',
  fixedPay: false,
  invoiceNumber: 'INV-20260930',
  invoiceDate: '2026-09-30',
  daysWorked: 20,
  hoursWorked: 160,
  hourlyRateCents: 0,
  bonusCents: 0,
  expenses: [],
  wiseLink: '',
  sendTo: 'payroll@ihp.test',
}

const FILLED: BillingStatementValues = {
  ...INITIAL,
  hourlyRateCents: 6_000,
  wiseLink: 'https://wise.com/x',
}

function open(initial = INITIAL, onClose = vi.fn(), paidDaysOff = 0) {
  render(
    <BillingStatementModal
      opened
      onClose={onClose}
      period={{ from: '2026-09-01', to: '2026-09-30' }}
      paidDaysOff={paidDaysOff}
      initial={initial}
    />,
  )
  return onClose
}

describe('BillingStatementModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    print.printHtml.mockReset()
    rpc.listBillingStatements.mockResolvedValue([])
    rpc.saveBillingStatement.mockResolvedValue({ id: 'st-1' })
  })

  it('shows who is billing from the profile, with nothing to type', () => {
    open()

    expect(screen.getByText('Dana Reyes')).toBeInTheDocument()
    expect(screen.getByText('Virtual assistant')).toBeInTheDocument()
    expect(screen.getByText('Hourly rate', { selector: 'dd' })).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: /Full name|Position/ })).not.toBeInTheDocument()
  })

  it('starts from the timesheet', () => {
    open()

    expect(screen.getByLabelText(/Days worked/)).toHaveValue('20')
    expect(screen.getByLabelText(/Hours worked/)).toHaveValue('160')
  })

  it('lets the days and hours be corrected, retotals and saves what was typed', async () => {
    const user = userEvent.setup()
    open(FILLED)

    await user.clear(screen.getByLabelText(/Days worked/))
    await user.type(screen.getByLabelText(/Days worked/), '18')
    await user.clear(screen.getByLabelText(/Hours worked/))
    await user.type(screen.getByLabelText(/Hours worked/), '150')

    // 150 hours at $60.
    expect(screen.getByText('$9,000.00 USD')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Save and print' }))

    await waitFor(() =>
      expect(rpc.saveBillingStatement).toHaveBeenCalledWith(
        expect.objectContaining({ daysWorked: 18, hoursWorked: 150 }),
      ),
    )
  })

  it('says how many of the days were paid leave', () => {
    open(INITIAL, vi.fn(), 2)

    expect(screen.getByText('Days worked includes 2 paid days off.')).toBeInTheDocument()
  })

  it('asks for the rate and Wise link before saving', async () => {
    const user = userEvent.setup()
    open()

    await user.click(screen.getByRole('button', { name: 'Save and print' }))

    expect(await screen.findByText('Enter your rate.')).toBeInTheDocument()
    expect(
      screen.getByText('Paste your Wise payment link, starting with https://.'),
    ).toBeInTheDocument()
    expect(rpc.saveBillingStatement).not.toHaveBeenCalled()
    expect(print.printHtml).not.toHaveBeenCalled()
  })

  it('totals the bill as it is typed, saves it with the period, then prints it', async () => {
    const user = userEvent.setup()
    const onClose = open()

    await user.type(screen.getByLabelText(/Hourly rate/), '45')
    await user.type(screen.getByLabelText(/^Bonus/), '50')
    await user.click(screen.getByRole('button', { name: 'Add an expense' }))
    await user.type(screen.getByLabelText('Expense 1'), 'Internet')
    await user.type(screen.getByLabelText('Expense 1 amount'), '25')
    await user.type(screen.getByLabelText(/Wise payment link/), 'https://wise.com/pay/r/abc')

    expect(screen.getByText('$7,275.00 USD')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Save and print' }))

    await waitFor(() =>
      expect(rpc.saveBillingStatement).toHaveBeenCalledWith(
        expect.objectContaining({
          hourlyRateCents: 4_500,
          bonusCents: 5_000,
          expenses: [{ description: 'Internet', amountCents: 2_500 }],
          periodStart: '2026-09-01',
          periodEnd: '2026-09-30',
        }),
      ),
    )
    await waitFor(() => expect(print.printHtml).toHaveBeenCalledOnce())
    expect(String(print.printHtml.mock.calls[0]?.[0])).toContain('$7,275.00 USD')
    expect(onClose).toHaveBeenCalled()
  })

  it('keeps the form, says why and prints nothing when the server refuses', async () => {
    rpc.saveBillingStatement.mockRejectedValue(
      new Error('The billing period ends before it starts.'),
    )
    const user = userEvent.setup()
    const onClose = open(FILLED)

    await user.click(screen.getByRole('button', { name: 'Save and print' }))

    expect(
      await screen.findAllByText('The billing period ends before it starts.'),
    ).not.toHaveLength(0)
    expect(screen.getByLabelText(/Hourly rate/)).toHaveValue('$60')
    expect(print.printHtml).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('says the statement is saved when only the print view fails', async () => {
    print.printHtml.mockImplementation(() => {
      throw new Error('blocked')
    })
    const user = userEvent.setup()
    const onClose = open(FILLED)

    await user.click(screen.getByRole('button', { name: 'Save and print' }))

    expect(
      await screen.findByText(/The statement is saved, but the print view/),
    ).toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('saves, then downloads the statement as a PDF named for it', async () => {
    const user = userEvent.setup()
    const onClose = open(FILLED)

    await user.click(screen.getByRole('button', { name: 'Save and download PDF' }))

    await waitFor(() => expect(download.downloadFile).toHaveBeenCalledOnce())
    expect(rpc.saveBillingStatement).toHaveBeenCalled()
    expect(download.downloadFile).toHaveBeenCalledWith(
      expect.objectContaining({
        fileName: 'Billing statement - Dana Reyes - INV-20260930.pdf',
        contentType: 'application/pdf',
      }),
    )
    expect(print.printHtml).not.toHaveBeenCalled()
    expect(onClose).toHaveBeenCalled()
  })

  it('saves the recipient, downloads the PDF to attach and opens the mail app', async () => {
    const user = userEvent.setup()
    open(FILLED)

    await user.clear(screen.getByLabelText(/Send to/))
    await user.type(screen.getByLabelText(/Send to/), 'billing@client.test')
    await user.click(screen.getByRole('button', { name: 'Save and create email' }))

    await waitFor(() => expect(download.downloadFile).toHaveBeenCalledOnce())
    expect(rpc.saveBillingStatement).toHaveBeenCalledWith(
      expect.objectContaining({ sendTo: 'billing@client.test' }),
    )
    expect(download.downloadFile.mock.calls[0]?.[0].fileName).toBe(
      'Billing statement - Dana Reyes - INV-20260930.pdf',
    )
    expect(mail.openMailto).toHaveBeenCalledOnce()
    expect(mail.openMailto.mock.calls[0]?.[0]).toMatch(/^mailto:billing%40client\.test\?subject=/)
    expect(toast.show).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining(
          'your mail app is opening. Attach the downloaded Billing statement - Dana Reyes - INV-20260930.pdf',
        ),
      }),
    )
  })

  it('refuses a malformed recipient before saving anything', async () => {
    const user = userEvent.setup()
    open(FILLED)

    await user.clear(screen.getByLabelText(/Send to/))
    await user.type(screen.getByLabelText(/Send to/), 'billing@')
    await user.click(screen.getByRole('button', { name: 'Save and create email' }))

    expect(
      await screen.findByText('Enter an email address, or leave it blank.'),
    ).toBeInTheDocument()
    expect(rpc.saveBillingStatement).not.toHaveBeenCalled()
    expect(download.downloadFile).not.toHaveBeenCalled()
    expect(mail.openMailto).not.toHaveBeenCalled()
  })

  it('says the statement is saved when only the file could not be made', async () => {
    download.downloadFile.mockImplementationOnce(() => {
      throw new Error('blocked')
    })
    const user = userEvent.setup()
    const onClose = open(FILLED)

    await user.click(screen.getByRole('button', { name: 'Save and download PDF' }))

    expect(
      await screen.findByText(/The statement is saved, but the PDF could not be created/),
    ).toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('bills a fixed amount once, whatever the days', async () => {
    const user = userEvent.setup()
    open({ ...INITIAL, fixedPay: true })

    expect(screen.getByText(/You are on fixed pay/)).toBeInTheDocument()
    await user.type(screen.getByLabelText(/Fixed amount/), '1500')

    expect(screen.getByText('$1,500.00 USD')).toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <BillingStatementModal
        opened
        onClose={vi.fn()}
        period={{ from: '2026-09-01', to: '2026-09-30' }}
        initial={INITIAL}
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
