import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const sent = vi.hoisted(() => [] as Record<string, unknown>[])

vi.mock('@aws-sdk/client-sesv2', () => ({
  SESv2Client: class {
    async send(command: { input: Record<string, unknown> }) {
      sent.push(command.input)
    }
  },
  SendEmailCommand: class {
    constructor(public input: Record<string, unknown>) {}
  },
}))

const { sendShopEmail } = await import('./email')

describe('sendShopEmail', () => {
  beforeEach(() => {
    sent.length = 0
    vi.stubEnv('EMAIL_FROM', 'IHP+ <no-reply@ihp.example>')
    vi.stubEnv('EMAIL_REPLY_TO', 'info@ihp.example')
  })
  afterEach(() => vi.unstubAllEnvs())

  it('sends replies to EMAIL_REPLY_TO, copies the CC list and marks inline files inline', async () => {
    const ok = await sendShopEmail({
      to: 'orders@abc.example',
      cc: ['boss@abc.example'],
      subject: 'Order #10',
      html: '<img src="cid:logo">',
      text: 'Order #10',
      attachments: [
        { name: 'logo.png', mime: 'image/png', content: new Uint8Array([1]), inline: 'logo' },
        { name: 'order.pdf', mime: 'application/pdf', content: new Uint8Array([2]) },
      ],
    })

    expect(ok).toBe(true)
    const [input] = sent
    expect(input?.ReplyToAddresses).toEqual(['info@ihp.example'])
    expect(input?.Destination).toEqual({
      ToAddresses: ['orders@abc.example'],
      CcAddresses: ['boss@abc.example'],
    })
    const files = (input?.Content as { Simple: { Attachments: Record<string, unknown>[] } }).Simple
      .Attachments
    expect(files.map((file) => [file.FileName, file.ContentDisposition, file.ContentId])).toEqual([
      ['logo.png', 'INLINE', 'logo'],
      ['order.pdf', 'ATTACHMENT', undefined],
    ])
  })
})
